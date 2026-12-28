import "server-only";

/**
 * Slows down guessing: after too many tries from one address, that address waits.
 * Each server counts for itself, so this is a brake and not a wall.
 */
const WINDOW = 10 * 60 * 1000;
const MOST = 30;

const home = globalThis as typeof globalThis & { __docBuddyTries?: Map<string, number[]> };
const tries: Map<string, number[]> = (home.__docBuddyTries ??= new Map());

const keyOf = (request: Request, what: string) => `${what} ${request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local"}`;
const recent = (key: string) => (tries.get(key) ?? []).filter((at) => Date.now() - at < WINDOW);

export const tooMany = (request: Request, what: string) => recent(keyOf(request, what)).length >= MOST;

export function countTry(request: Request, what: string) {
  const key = keyOf(request, what);
  tries.set(key, [...recent(key), Date.now()]);
  if (tries.size > 5000) for (const old of tries.keys()) if (!recent(old).length) tries.delete(old);
}
