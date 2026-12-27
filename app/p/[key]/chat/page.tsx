import type { Metadata } from "next";
import { Chat } from "@/components/patient/Chat";
import { SAMPLE_MODE } from "@/lib/ai";
import { SAMPLE_CHAT } from "@/lib/sample-consult";
import { approvedOrBack } from "../approved";

export const metadata: Metadata = { title: "Doc Buddy" };

export default async function ChatPage({ params }: PageProps<"/p/[key]/chat">) {
  const { key } = await params;
  await approvedOrBack(key);
  return <Chat patientKey={key} ideas={SAMPLE_CHAT.map((ready) => ready.text)} sampleMode={SAMPLE_MODE} />;
}
