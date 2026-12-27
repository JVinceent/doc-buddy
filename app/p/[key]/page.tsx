import { notFound, redirect } from "next/navigation";
import { PatientApp } from "@/components/patient/PatientApp";
import { patientView } from "@/lib/consult";
import { findConsult } from "@/lib/store";

export default async function Patient({ params }: PageProps<"/p/[key]">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) notFound();
  if (consult.stage === "approved") redirect(`/p/${key}/today`);
  return <PatientApp patientKey={key} first={patientView(consult)} />;
}
