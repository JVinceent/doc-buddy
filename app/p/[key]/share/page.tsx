import type { Metadata } from "next";
import { Share } from "@/components/patient/Share";
import { shareable } from "@/lib/care";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "Ano ang makikita ni Doc?" };

export default async function SharePage({ params }: PageProps<"/p/[key]/share">) {
  const { key } = await params;
  const consult = await approvedConsult(key);
  return <Share patientKey={key} notes={shareable(consult)} before={consult.shared} />;
}
