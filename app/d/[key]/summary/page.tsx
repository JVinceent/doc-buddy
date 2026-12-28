import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoctorSummary } from "@/components/doctor/DoctorSummary";
import { doctorView } from "@/lib/consult";
import { findConsult } from "@/lib/store";

export const metadata: Metadata = { title: "The last 14 days" };

export default async function SummaryPage({ params, searchParams }: PageProps<"/d/[key]/summary">) {
  const { key } = await params;
  const consult = await findConsult("doctor", key);
  if (!consult) notFound();
  return <DoctorSummary doctorKey={key} first={doctorView(consult)} fromHome={(await searchParams).from === "home"} />;
}
