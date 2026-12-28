import type { Metadata } from "next";
import { Share } from "@/components/patient/Share";
import { shareable, sharingNow } from "@/lib/care";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "What can Doc see?" };

export default async function SharePage({ params }: PageProps<"/p/[key]/share">) {
  const { key } = await params;
  const consult = await approvedConsult(key);
  return <Share patientKey={key} notes={shareable(consult)} first={sharingNow(consult)} sharedAt={consult.shared?.at ?? null} account={!!consult.owner} />;
}
