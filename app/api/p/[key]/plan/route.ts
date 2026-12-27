import { ok, unknownKey, waiting } from "@/lib/api";
import { approvedPlan } from "@/lib/consult";
import { findConsult } from "@/lib/store";

/** Mika's plan. Until the doctor approves it, this sends nothing but "waiting". */
export async function GET(_request: Request, { params }: RouteContext<"/api/p/[key]/plan">) {
  const consult = await findConsult("patient", (await params).key);
  if (!consult) return unknownKey();
  const approved = approvedPlan(consult);
  return approved ? ok(approved) : waiting();
}
