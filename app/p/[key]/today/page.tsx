import type { Metadata } from "next";
import { Today } from "@/components/patient/Today";
import { sampleMode } from "@/lib/ai";
import { todayView } from "@/lib/care";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "Ngayon" };

export default async function TodayPage({ params }: PageProps<"/p/[key]/today">) {
  const { key } = await params;
  const view = todayView(await approvedConsult(key))!;
  return <Today patientKey={key} first={view} sampleMode={sampleMode()} />;
}
