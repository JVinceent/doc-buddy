import { ok } from "@/lib/api";
import { startDemoVisit } from "@/lib/session";
import { createDemo } from "@/lib/store";

/** One tap in, with no form. A guest sees Mika's made-up story in a demo that only their own browser can open. */
export async function POST() {
  const { patientKey, doctorKey } = await createDemo(await startDemoVisit());
  return ok({ as: "mia", patientKey, doctorKey });
}
