import type { Metadata } from "next";
import { ExampleToday } from "@/components/ExampleToday";
import { HelpProvider } from "@/components/help/HelpProvider";
import { Tips } from "@/components/Tips";

export const metadata: Metadata = { title: "Paano gamitin" };

/** Right after sign-up and before any consult, so everything behind the tips is a fixed example. */
export default function TipsPage() {
  return (
    <HelpProvider>
      <ExampleToday />
      <Tips />
    </HelpProvider>
  );
}
