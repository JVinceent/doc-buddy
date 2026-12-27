import type { Metadata } from "next";
import { Choose } from "@/components/patient/Choose";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "Sino ang gusto mong kausapin?" };

export default async function TalkPage({ params }: PageProps<"/p/[key]/talk">) {
  const { key } = await params;
  await approvedConsult(key);
  return <Choose patientKey={key} />;
}
