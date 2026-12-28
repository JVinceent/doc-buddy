import { cookies } from "next/headers";
import { HelpProvider } from "@/components/help/HelpProvider";
import { LookProvider } from "@/components/LookProvider";
import { NameProvider } from "@/components/NameProvider";
import { nameOf } from "@/lib/consult";
import { isNight } from "@/lib/day";
import { LOOK_COOKIE, lookFrom } from "@/lib/look";
import { findConsult } from "@/lib/store";
import { SAMPLE_NAME } from "@/lib/words";

export default async function PatientLayout({ children, params }: LayoutProps<"/p/[key]">) {
  const consult = await findConsult("patient", (await params).key);
  return (
    <LookProvider cookie={LOOK_COOKIE} first={lookFrom((await cookies()).get(LOOK_COOKIE)?.value)} firstNight={isNight()}>
      <NameProvider name={consult ? nameOf(consult) : SAMPLE_NAME}>
        <HelpProvider>{children}</HelpProvider>
      </NameProvider>
    </LookProvider>
  );
}
