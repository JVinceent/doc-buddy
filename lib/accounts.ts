import "server-only";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";

/**
 * The people who signed up. All of them are patients: the app can't check if someone is a real doctor.
 * Online, Supabase Auth keeps the emails and passwords. Without the Supabase settings they stay in memory, like the consults.
 */
export type Account = { id: string; name: string };
export type NewAccount = { email: string; password: string; name: string };

type Shelf = {
  /** null means the email already has an account. */
  create(person: NewAccount): Promise<Account | null>;
  /** null means the email or the password isn't right. */
  check(email: string, password: string): Promise<Account | null>;
  remove(id: string): Promise<void>;
};

/** The two made-up people. The README shows their password, so each log in only ever opens a demo of its own. */
const DEMO: Record<string, "mia" | "doctor"> = { "mika@gmail.com": "mia", "dra.cruz@gmail.com": "doctor" };
const DEMO_PASSWORD = "docbuddy";

export const isDemo = (email: string) => Object.hasOwn(DEMO, email);
export const demoSide = (email: string, password: string) => (isDemo(email) && password === DEMO_PASSWORD ? DEMO[email] : null);

/* ---------- In memory ---------- */

type Saved = Account & { email: string; salt: Buffer; hash: Buffer };
const home = globalThis as typeof globalThis & { __docBuddyAccounts?: Map<string, Saved> };
const people: Map<string, Saved> = (home.__docBuddyAccounts ??= new Map());
const hashed = (password: string, salt: Buffer) => scryptSync(password, salt, 32);

const memory: Shelf = {
  async create({ email, password, name }) {
    if (people.has(email)) return null;
    const salt = randomBytes(16);
    const id: string = randomUUID();
    people.set(email, { id, name, email, salt, hash: hashed(password, salt) });
    return { id, name };
  },
  async check(email, password) {
    const found = people.get(email);
    return found && timingSafeEqual(found.hash, hashed(password, found.salt)) ? { id: found.id, name: found.name } : null;
  },
  async remove(id) {
    for (const one of people.values()) if (one.id === id) people.delete(one.email);
  },
};

/* ---------- In Supabase ---------- */

type User = { id: string; user_metadata?: { name?: unknown } };
const account = (user: User): Account => ({ id: user.id, name: typeof user.user_metadata?.name === "string" ? user.user_metadata.name : "" });

function supabase(url: string, secret: string): Shelf {
  const send = (method: string, path: string, body?: unknown) =>
    fetch(`${url.replace(/\/+$/, "")}/auth/v1/${path}`, {
      method,
      cache: "no-store",
      signal: AbortSignal.timeout(8_000),
      headers: { apikey: secret, "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  // The status and Supabase's own short code only. Never the email or the password.
  const failed = (answer: Response, code: string) => new Error(`Supabase Auth answered ${answer.status} ${code}`);
  const codeOf = async (answer: Response) => String(((await answer.json().catch(() => ({}))) as { error_code?: unknown }).error_code ?? "");

  return {
    async create({ email, password, name }) {
      // Confirmed at once: Supabase's own email sends two messages an hour, and only to the project's team.
      const answer = await send("POST", "admin/users", { email, password, email_confirm: true, user_metadata: { name } });
      if (answer.ok) return account((await answer.json()) as User);
      const code = await codeOf(answer);
      if (code === "email_exists" || code === "user_already_exists") return null;
      throw failed(answer, code);
    },
    async check(email, password) {
      const answer = await send("POST", "token?grant_type=password", { email, password });
      if (answer.ok) return account(((await answer.json()) as { user: User }).user);
      const code = await codeOf(answer);
      if (code === "invalid_credentials") return null;
      throw failed(answer, code);
    },
    async remove(id) {
      const answer = await send("DELETE", `admin/users/${encodeURIComponent(id)}`);
      if (!answer.ok && answer.status !== 404) throw failed(answer, await codeOf(answer));
    },
  };
}

/** The same choice as in store.ts. */
export function accounts(): Shelf {
  const url = process.env.SUPABASE_URL?.trim();
  const secret = process.env.SUPABASE_SECRET_KEY?.trim();
  if (url && secret) return supabase(url, secret);
  if (process.env.VERCEL) throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY are not both set.");
  return memory;
}
