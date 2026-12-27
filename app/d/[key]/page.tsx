import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoctorApp } from "@/components/doctor/DoctorApp";
import { doctorView } from "@/lib/consult";
import { findConsult } from "@/lib/store";

export const metadata: Metadata = { title: "Doc Buddy for Dra. Cruz" };

export default async function Doctor({ params }: PageProps<"/d/[key]">) {
  const { key } = await params;
  const consult = await findConsult("doctor", key);
  if (!consult) notFound();
  return <DoctorApp doctorKey={key} first={doctorView(consult)} />;
}
