import { ok, refused } from "@/lib/api";
import { patientCan } from "@/lib/consult";
import { earlierPlan } from "@/lib/sample-consult";
import { readSession } from "@/lib/session";
import { changeConsult, createDemo, findOwned } from "@/lib/store";

/**
 * Starts a new demo. Mika already has a made-up plan from an earlier visit.
 * A person who signed up goes back to the made-up plan instead, and keeps their own notes.
 */
export async function POST() {
  const session = await readSession();
  if (session?.kind !== "account") {
    const { patientKey, doctorKey } = await createDemo(session ?? undefined);
    return ok({ patientKey, doctorKey });
  }
  const mine = await findOwned(session.id);
  const again = mine && (await changeConsult("patient", mine.patientKey, (c) => patientCan.startOver(c, earlierPlan(Date.now()))));
  return again ? ok({ patientKey: again.patientKey, doctorKey: again.doctorKey }) : refused("logged out");
}
