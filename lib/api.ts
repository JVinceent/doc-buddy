import "server-only";
import { NotNow } from "./consult";
import { MAX_TEXT } from "./limits";

const reply = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

export const ok = (body: unknown) => reply(body);
/** The same answer for an unknown key and for the other side's key. */
export const unknownKey = () => reply({ status: "not found" }, 404);
/** Mika asked for something the doctor has not approved yet. */
export const waiting = () => reply({ status: "waiting" }, 403);
export const badRequest = () => reply({ status: "bad request" }, 400);

/** The consult is not at a point where this can happen. */
export const notNow = () => reply({ status: "not now" }, 409);

/** Logging in or signing up did not work. The page picks its words by `status`. */
export const refused = (status: "wrong" | "taken" | "wait" | "logged out") => reply({ status }, { wrong: 401, taken: 409, wait: 429, "logged out": 401 }[status]);

class BadText extends Error {}

export type Body = Record<string, unknown>;

/** Text from a request: a real string with something in it, and not too long. */
export function textFrom(body: Body, field = "text"): string {
  const value = body[field];
  if (typeof value !== "string") throw new BadText();
  const text = value.trim();
  if (!text || text.length > MAX_TEXT) throw new BadText();
  return text;
}

/** Reads the request, runs `act`, and turns a refusal into a status code. */
export async function handle(request: Request, act: (body: Body) => Promise<Response>): Promise<Response> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest();
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) return badRequest();
  try {
    return await act(body as Body);
  } catch (problem) {
    if (problem instanceof BadText) return badRequest();
    if (problem instanceof NotNow) return notNow();
    throw problem;
  }
}
