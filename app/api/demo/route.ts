import { ok } from "@/lib/api";
import { createDemo } from "@/lib/store";

/** Starts a new demo. Mika already has a made-up plan from an earlier visit, and only this route can give her one. */
export async function POST() {
  const { patientKey, doctorKey } = await createDemo();
  return ok({ patientKey, doctorKey });
}
