import "server-only";
import { randomBytes } from "node:crypto";
import { after } from "next/server";
import { cache } from "react";
import { freshConsult } from "./consult";
import { EARLIER_NOTES, earlierPlan } from "./sample-consult";
import { type Session, readSession } from "./session";
import type { Consult } from "./types";

/**
 * Saves and loads consults. Pages go through these functions only.
 * With SUPABASE_URL and SUPABASE_SECRET_KEY set, consults go to the database (supabase/schema.sql).
 * Without them they stay in memory, which is enough for one laptop.
 * When something breaks it throws, and the page says so. It never makes up a consult.
 */
type Side = "patient" | "doctor";

type Shelf = {
  add(consult: Consult): Promise<void>;
  find(side: Side, key: string): Promise<Consult | null>;
  /** Saves only if nobody else has saved since `version`. False means someone has. */
  replace(consult: Consult, version: number): Promise<boolean>;
  /** Leaves the ones that belong to an account. */
  clearOld(before: number): Promise<void>;
  /** The newest consult of an account, or the one with this code. */
  search(by: "owner" | "code", value: string): Promise<Consult | null>;
  removeOwned(owner: string): Promise<void>;
};

const ONE_DAY = 24 * 60 * 60 * 1000;
const TRIES = 8;
const newKey = () => randomBytes(18).toString("base64url");

/* ---------- In memory ---------- */

type Maps = Record<Side, Map<string, Consult>>;
// Kept on globalThis so every route shares it and it survives a hot reload.
const home = globalThis as typeof globalThis & { __docBuddyConsults?: Maps };
const maps: Maps = (home.__docBuddyConsults ??= { patient: new Map(), doctor: new Map() });

const memory: Shelf = {
  async add(consult) {
    const copy = structuredClone(consult);
    maps.patient.set(copy.patientKey, copy);
    maps.doctor.set(copy.doctorKey, copy);
  },
  async find(side, key) {
    const found = maps[side].get(key);
    return found ? structuredClone(found) : null;
  },
  async replace(consult, version) {
    if ((maps.patient.get(consult.patientKey)?.version ?? 0) !== version) return false;
    await memory.add(consult);
    return true;
  },
  async clearOld(before) {
    for (const old of maps.patient.values()) {
      if (old.owner || old.createdAt >= before) continue;
      maps.patient.delete(old.patientKey);
      maps.doctor.delete(old.doctorKey);
    }
  },
  async search(by, value) {
    const found = [...maps.patient.values()].findLast((one) => (by === "owner" ? one.owner : one.link?.code) === value);
    return found ? structuredClone(found) : null;
  },
  async removeOwned(owner) {
    for (const one of maps.patient.values()) {
      if (one.owner !== owner) continue;
      maps.patient.delete(one.patientKey);
      maps.doctor.delete(one.doctorKey);
    }
  },
};

/* ---------- In Supabase ---------- */

const iso = (at: number) => new Date(at).toISOString();

function database(url: string, secret: string): Shelf {
  const table = `${url.replace(/\/+$/, "")}/rest/v1/consults`;

  async function send(method: string, where: Record<string, string>, body?: unknown, prefer = "return=minimal"): Promise<Response> {
    const answer = await fetch(`${table}?${new URLSearchParams(where)}`, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
      headers: { apikey: secret, "Content-Type": "application/json", Prefer: prefer },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    // The status only. The address holds a consult's key.
    if (!answer.ok) throw new Error(`The database answered ${answer.status}.`);
    return answer;
  }

  return {
    async add(c) {
      await send("POST", {}, { patient_key: c.patientKey, doctor_key: c.doctorKey, created_at: iso(c.createdAt), version: c.version, data: c });
    },
    async find(side, key) {
      const rows: { data: Consult }[] = await (await send("GET", { select: "data", [`${side}_key`]: `eq.${key}` })).json();
      return rows[0]?.data ?? null;
    },
    async replace(c, version) {
      const where = { patient_key: `eq.${c.patientKey}`, version: `eq.${version}`, select: "version" };
      const rows: unknown[] = await (await send("PATCH", where, { version: c.version, data: c }, "return=representation")).json();
      return rows.length === 1;
    },
    async clearOld(before) {
      await send("DELETE", { created_at: `lt.${iso(before)}`, "data->>owner": "is.null" });
    },
    async search(by, value) {
      const where = { select: "data", [by === "owner" ? "data->>owner" : "data->link->>code"]: `eq.${value}`, order: "created_at.desc", limit: "1" };
      const rows: { data: Consult }[] = await (await send("GET", where)).json();
      return rows[0]?.data ?? null;
    },
    async removeOwned(owner) {
      await send("DELETE", { "data->>owner": `eq.${owner}` });
    },
  };
}

function shelf(): Shelf {
  const url = process.env.SUPABASE_URL?.trim();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (url && secret) return database(url, secret);
  // Online, each request may reach a different server, so memory would lose consults.
  if (process.env.VERCEL) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not both set.");
  return memory;
}

/* ---------- What the app uses ---------- */

/** A consult with nothing approved. */
export const createConsult = () => create(null);
/**
 * Mika already has the made-up plan from an earlier visit, and shared the made-up notes since. The new consult is as locked as any other.
 * With a session, only that visitor can open it, on both sides.
 */
export const createDemo = (session?: Session) => create(earlierPlan(Date.now()), EARLIER_NOTES, session && { open: bothSides(session) });

const bothSides = ({ id }: Session) => ({ patient: [id], doctor: [id] });

/** The one consult of a person who signed up, with the same made-up plan as Mika's. It is made the first time. */
export async function consultOf(session: Session, name: string): Promise<Consult> {
  return (await shelf().search("owner", session.id)) ?? create(earlierPlan(Date.now()), EARLIER_NOTES, { owner: session.id, name, open: bothSides(session) });
}

export const findOwned = (id: string) => shelf().search("owner", id);
export const findByCode = (code: string) => shelf().search("code", code);
export const removeOwned = (id: string) => shelf().removeOwned(id);

async function create(earlier: Consult["approved"], shared: Consult["shared"] = null, whose: Pick<Consult, "open" | "owner" | "name"> = {}): Promise<Consult> {
  const now = Date.now();
  const consult: Consult = {
    patientKey: newKey(),
    doctorKey: newKey(),
    createdAt: now,
    version: 0,
    ...freshConsult(),
    earlier,
    questions: [],
    days: [],
    pains: [],
    shared,
    calls: { all: 0, chat: 0 },
    ...whose,
  };
  const place = shelf();
  await place.add(consult);
  // Old consults are never opened again, so nobody waits for this part, and a new demo can start even if it fails.
  after(() => place.clearOld(now - ONE_DAY).catch(() => console.warn("Old consults could not be deleted this time.")));
  return consult;
}

/**
 * For every page and route: the consult, if this visitor may open this side of it.
 * One render asks for it once, even when the page and its frame both need it.
 */
export const findConsult = cache(async (side: Side, key: string): Promise<Consult | null> => {
  const found = await loadConsult(side, key);
  if (!found?.open) return found;
  const session = await readSession();
  return session && found.open[side].includes(session.id) ? found : null;
});

/** Without the check on who is asking, for work that goes on after a reply. Each side has its own key, so one side's key finds nothing on the other. */
export async function loadConsult(side: Side, key: string): Promise<Consult | null> {
  if (!/^[\w-]{24}$/.test(key)) return null;
  const found = await shelf().find(side, key);
  return found && (found.owner || Date.now() - found.createdAt < ONE_DAY) ? found : null;
}

/**
 * Runs one change from start to finish. Routes call findConsult first, which checks who is asking.
 * If `change` throws, nothing is saved.
 * If the other side saved in the meantime, it runs again on what they saved.
 */
export async function changeConsult(side: Side, key: string, change: (consult: Consult) => void): Promise<Consult | null> {
  for (let tries = 1; tries <= TRIES; tries += 1) {
    const consult = await loadConsult(side, key);
    if (!consult) return null;
    const version = consult.version ?? 0;
    change(consult);
    consult.version = version + 1;
    if (await shelf().replace(consult, version)) return consult;
    await new Promise((resolve) => setTimeout(resolve, Math.random() * 60 * tries));
  }
  throw new Error("The consult was too busy to save.");
}
