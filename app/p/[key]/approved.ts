import { notFound, redirect } from "next/navigation";
import { approvedPlan } from "@/lib/consult";
import { findConsult } from "@/lib/store";

/** For My Plan and Chat: the approved copy, or back to the waiting page. */
export async function approvedOrBack(key: string) {
  const consult = await findConsult("patient", key);
  if (!consult) notFound();
  const approved = approvedPlan(consult);
  if (!approved) redirect(`/p/${key}`);
  return approved;
}
