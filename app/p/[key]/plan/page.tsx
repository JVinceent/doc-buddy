import type { Metadata } from "next";
import { MyPlan } from "@/components/patient/MyPlan";
import { sampleMode } from "@/lib/ai";
import { approvedOrBack } from "../approved";

export const metadata: Metadata = { title: "Ang plano mo" };

export default async function PlanPage({ params }: PageProps<"/p/[key]/plan">) {
  const { key } = await params;
  return <MyPlan patientKey={key} approved={await approvedOrBack(key)} sampleMode={sampleMode()} />;
}
