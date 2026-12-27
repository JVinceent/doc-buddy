import { notFound, redirect } from "next/navigation";
import { approvedPlan } from "@/lib/consult";
import { findConsult } from "@/lib/store";
import type { Consult } from "@/lib/types";

/** For every page after approval: the consult, or back to the waiting page. Server only. */
export async function approvedConsult(key: string): Promise<Consult> {
  const consult = await findConsult("patient", key);
  if (!consult) notFound();
  if (!approvedPlan(consult)) redirect(`/p/${key}`);
  return consult;
}

/** The approved copy itself. */
export const approvedOrBack = async (key: string) => approvedPlan(await approvedConsult(key))!;
