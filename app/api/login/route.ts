import { accounts, demoSide } from "@/lib/accounts";
import { badRequest, handle, ok, refused } from "@/lib/api";
import { startAccount, startDemoVisit } from "@/lib/session";
import { consultOf, createDemo } from "@/lib/store";
import { countTry, tooMany } from "@/lib/tries";

/** Mika and Dra. Cruz get a new demo each time. A person who signed up gets back the consult they had. */
export async function POST(request: Request) {
  if (tooMany(request, "login")) return refused("wait");
  return handle(request, async (body) => {
    if (typeof body.email !== "string" || typeof body.password !== "string") return badRequest();
    const email = body.email.trim().toLowerCase();

    const as = demoSide(email, body.password);
    if (as) {
      const { patientKey, doctorKey } = await createDemo(await startDemoVisit());
      return ok({ as, patientKey, doctorKey });
    }

    const person = await accounts().check(email, body.password);
    if (!person) {
      countTry(request, "login");
      return refused("wrong");
    }
    const { patientKey, doctorKey } = await consultOf(await startAccount(person.id), person.name);
    return ok({ as: "mia", patientKey, doctorKey });
  });
}
