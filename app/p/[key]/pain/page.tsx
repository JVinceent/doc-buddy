import type { Metadata } from "next";
import { PainDrawing } from "@/components/patient/PainDrawing";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "Where do you feel it?" };

export default async function PainPage({ params }: PageProps<"/p/[key]/pain">) {
  const { key } = await params;
  await approvedConsult(key);
  return <PainDrawing patientKey={key} />;
}
