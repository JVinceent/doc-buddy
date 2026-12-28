import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DoctorHome } from "@/components/doctor/DoctorHome";
import { doctorView } from "@/lib/consult";
import { greeting } from "@/lib/day";
import { findConsult } from "@/lib/store";

export const metadata: Metadata = { title: "Home, Dra. Cruz" };

export default async function DoctorHomePage({ params, searchParams }: PageProps<"/d/[key]/home">) {
  const { key } = await params;
  const consult = await findConsult("doctor", key);
  if (!consult) notFound();
  return <DoctorHome doctorKey={key} hello={`${greeting()}, Dra. Cruz`} first={doctorView(consult)} note={(await searchParams).demo === "1"} />;
}
