import type { Metadata } from "next";
import { Notes } from "@/components/patient/Notes";
import { sampleMode } from "@/lib/ai";
import { notesView } from "@/lib/care";
import { approvedConsult } from "../approved";

export const metadata: Metadata = { title: "Your visit" };

export default async function NotesPage({ params }: PageProps<"/p/[key]/plan">) {
  const { key } = await params;
  return <Notes patientKey={key} {...notesView(await approvedConsult(key))!} sampleMode={sampleMode()} />;
}
