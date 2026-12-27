import { HelpProvider } from "@/components/help/HelpProvider";

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return <HelpProvider>{children}</HelpProvider>;
}
