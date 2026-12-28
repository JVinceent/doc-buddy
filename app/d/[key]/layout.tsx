import { cookies } from "next/headers";
import { LookProvider } from "@/components/LookProvider";
import { NameProvider } from "@/components/NameProvider";
import { nameOf } from "@/lib/consult";
import { isNight } from "@/lib/day";
import { DOCTOR_LOOK_COOKIE, lookFrom } from "@/lib/look";
import { findConsult } from "@/lib/store";
import { SAMPLE_NAME } from "@/lib/words";

export default async function DoctorLayout({ children, params }: LayoutProps<"/d/[key]">) {
  const consult = await findConsult("doctor", (await params).key);
  return (
    <LookProvider cookie={DOCTOR_LOOK_COOKIE} first={lookFrom((await cookies()).get(DOCTOR_LOOK_COOKIE)?.value)} firstNight={isNight()}>
      <NameProvider name={consult ? nameOf(consult) : SAMPLE_NAME}>{children}</NameProvider>
    </LookProvider>
  );
}
