import { ok } from "@/lib/api";
import { createConsult } from "@/lib/store";

/** Starts a new demo. This is the only place that ever sends both keys. */
export async function POST() {
  const { patientKey, doctorKey } = await createConsult();
  return ok({ patientKey, doctorKey });
}
