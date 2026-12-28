import { accounts, isDemo } from "@/lib/accounts";
import { badRequest, handle, ok, refused } from "@/lib/api";
import { MAX_NAME, MAX_PASSWORD, MIN_PASSWORD } from "@/lib/limits";
import { startAccount } from "@/lib/session";
import { consultOf } from "@/lib/store";
import { countTry, tooMany } from "@/lib/tries";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** Letters first, then letters, spaces and what names use. */
const NAME = /^\p{L}[\p{L}\p{M} .'’-]*$/u;

/** Makes a patient's account and logs them in. */
export async function POST(request: Request) {
  if (tooMany(request, "sign-up")) return refused("wait");
  return handle(request, async (body) => {
    if (typeof body.name !== "string" || typeof body.email !== "string" || typeof body.password !== "string") return badRequest();
    const name = body.name.trim().replace(/\s+/g, " ");
    const email = body.email.trim().toLowerCase();
    const { password } = body;
    if (name.length > MAX_NAME || !NAME.test(name) || email.length > 254 || !EMAIL.test(email)) return badRequest();
    if (password.length < MIN_PASSWORD || Buffer.byteLength(password) > MAX_PASSWORD) return badRequest();

    countTry(request, "sign-up");
    const person = isDemo(email) ? null : await accounts().create({ email, password, name });
    if (!person) return refused("taken");
    const { patientKey, doctorKey } = await consultOf(await startAccount(person.id), person.name);
    return ok({ as: "mia", patientKey, doctorKey });
  });
}
