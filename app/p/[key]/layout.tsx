import { cookies } from "next/headers";
import { HelpProvider } from "@/components/help/HelpProvider";
import { LookProvider } from "@/components/LookProvider";
import { isNight } from "@/lib/day";
import { LOOK_COOKIE, lookFrom } from "@/lib/look";

export default async function PatientLayout({ children }: { children: React.ReactNode }) {
  return (
    <LookProvider cookie={LOOK_COOKIE} first={lookFrom((await cookies()).get(LOOK_COOKIE)?.value)} firstNight={isNight()}>
      <HelpProvider>{children}</HelpProvider>
    </LookProvider>
  );
}
