import "server-only";
import { createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Who is logged in, in one signed cookie that the page's own code can't read.
 * "demo" is a visitor who logged in as Mika or Dra. Cruz. "account" is a person who signed up.
 */
export type Session = { id: string; kind: "demo" | "account"; until: number };

const NAME = "doc-buddy-session";
const WEEK = 7 * 24 * 60 * 60;

// With no database there are no lasting accounts either, so a key that lives as long as the server is enough.
const home = globalThis as typeof globalThis & { __docBuddySessionKey?: Buffer };

function signingKey(): Buffer {
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (secret) return Buffer.from(hkdfSync("sha256", secret, "", "doc-buddy session", 32));
  return (home.__docBuddySessionKey ??= randomBytes(32));
}

const sign = (text: string) => createHmac("sha256", signingKey()).update(text).digest();

/** null when nobody is logged in, or when the cookie is old or was changed. */
export async function readSession(): Promise<Session | null> {
  const [text, mark] = (await cookies()).get(NAME)?.value.split(".") ?? [];
  if (!text || !mark) return null;
  const right = sign(text);
  const given = Buffer.from(mark, "base64url");
  if (given.length !== right.length || !timingSafeEqual(given, right)) return null;
  const session = JSON.parse(Buffer.from(text, "base64url").toString()) as Session;
  return session.until > Date.now() ? session : null;
}

async function startSession(id: string, kind: Session["kind"]): Promise<Session> {
  const session: Session = { id, kind, until: Date.now() + WEEK * 1000 };
  const text = Buffer.from(JSON.stringify(session)).toString("base64url");
  (await cookies()).set(NAME, `${text}.${sign(text).toString("base64url")}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: !!process.env.VERCEL,
    path: "/",
    maxAge: WEEK,
  });
  return session;
}

export const startAccount = (id: string) => startSession(id, "account");

/** One browser stays one demo visitor, so Mika and Dra. Cruz can be open in two tabs. */
export async function startDemoVisit(): Promise<Session> {
  const now = await readSession();
  return startSession(now?.kind === "demo" ? now.id : `demo-${randomBytes(18).toString("base64url")}`, "demo");
}

export const endSession = async () => void (await cookies()).delete(NAME);
