import { ok } from "@/lib/api";
import { createConsult } from "@/lib/store";

/** Starts a consult with nothing approved. Only this and /api/demo ever send both keys. */
export async function POST() {
  const { patientKey, doctorKey } = await createConsult();
  return ok({ patientKey, doctorKey });
}
