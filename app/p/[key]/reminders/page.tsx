import type { Metadata } from "next";
import { RemindersPage } from "@/components/patient/RemindersPage";
import { remindersOf } from "@/lib/care";
import { approvedPlan } from "@/lib/consult";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "Mga paalala" };

export default async function Page({ params }: PageProps<"/p/[key]/reminders">) {
  const { key } = await params;
  const consult = await approvedConsult(key);
  return <RemindersPage patientKey={key} first={remindersOf(consult)} medicine={approvedPlan(consult)!.plan.medicine} />;
}
