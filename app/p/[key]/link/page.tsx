import type { Metadata } from "next";
import { LinkCode } from "@/components/patient/LinkCode";
import { linkView } from "@/lib/consult";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "Your code for Dra. Cruz" };

export default async function LinkPage({ params }: PageProps<"/p/[key]/link">) {
  const { key } = await params;
  return <LinkCode patientKey={key} first={linkView(await approvedConsult(key))} />;
}
