import "server-only";
import { randomBytes } from "node:crypto";
import type { Consult } from "./types";

/**
 * Saves and loads consults. Everything else goes through these functions, so the
 * memory below can be swapped for a database without touching the pages.
 */
type Side = "patient" | "doctor";
type Shelf = Record<Side, Map<string, Consult>>;

// Kept on globalThis so every route shares it and it survives a hot reload.
const home = globalThis as typeof globalThis & { __docBuddyConsults?: Shelf };
const shelf: Shelf = (home.__docBuddyConsults ??= { patient: new Map(), doctor: new Map() });

const ONE_DAY = 24 * 60 * 60 * 1000;
const newKey = () => randomBytes(18).toString("base64url");

export async function createConsult(): Promise<Consult> {
  const now = Date.now();
  for (const old of shelf.patient.values()) {
    if (now - old.createdAt < ONE_DAY) continue;
    shelf.patient.delete(old.patientKey);
    shelf.doctor.delete(old.doctorKey);
  }

  const consult: Consult = {
    patientKey: newKey(),
    doctorKey: newKey(),
    createdAt: now,
    stage: "agree",
    doctorAgreed: false,
    patientAgreed: null,
    startedAt: null,
    pausedSince: null,
    resumeAt: null,
    pausedMs: 0,
    skippedMs: 0,
    patientPaused: false,
    questions: [],
    draft: null,
    round: 0,
    asking: [],
    answers: [],
    repeated: null,
    approved: null,
    days: [],
    pains: [],
    shared: null,
    calls: { all: 0, chat: 0 },
  };
  shelf.patient.set(consult.patientKey, consult);
  shelf.doctor.set(consult.doctorKey, consult);
  return structuredClone(consult);
}

/** Each side has its own shelf, so one side's key finds nothing on the other. */
export async function findConsult(side: Side, key: string): Promise<Consult | null> {
  const found = shelf[side].get(key);
  return found ? structuredClone(found) : null;
}

/** Runs one change from start to finish. If `change` throws, nothing is saved. */
export async function changeConsult(
  side: Side,
  key: string,
  change: (consult: Consult) => void,
): Promise<Consult | null> {
  const found = shelf[side].get(key);
  if (!found) return null;
  const next = structuredClone(found);
  change(next);
  shelf.patient.set(next.patientKey, next);
  shelf.doctor.set(next.doctorKey, next);
  return structuredClone(next);
}
