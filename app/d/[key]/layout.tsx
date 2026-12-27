import { cookies } from "next/headers";
import { LookProvider } from "@/components/LookProvider";
import { isNight } from "@/lib/day";
import { DOCTOR_LOOK_COOKIE, lookFrom } from "@/lib/look";

export default async function DoctorLayout({ children }: { children: React.ReactNode }) {
  return (
    <LookProvider cookie={DOCTOR_LOOK_COOKIE} first={lookFrom((await cookies()).get(DOCTOR_LOOK_COOKIE)?.value)} firstNight={isNight()}>
      {children}
    </LookProvider>
  );
}
