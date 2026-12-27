import type { Metadata } from "next";
import { Back } from "@/components/patient/Back";
import { PatientScreen } from "@/components/patient/PatientScreen";
import { StartDemo } from "@/components/StartDemo";

export const metadata: Metadata = { title: "Magsimula" };

/** A sample only. The name can't be changed, and nothing here is saved or sent. */
export default function SignUp() {
  return (
    <PatientScreen start={<Back href="/" />} end={null} sheet={444}>
      <h1 id="nick" className="text-[26px] text-wrap leading-[1.24] tracking-[-0.01em]">
        Ano ang itatawag ko&nbsp;sa&nbsp;’yo?
      </h1>
      <p aria-labelledby="nick" className="mt-5 flex h-[60px] items-center rounded-[20px] bg-page px-5 text-[20px] font-semibold">
        Mia
      </p>
      <p className="mt-2.5 ml-1 text-[16px] text-quiet">Palayaw lang, sapat na.</p>
      <div className="mt-auto pt-6 pb-1">
        <p className="mb-3 text-center text-[14px] leading-snug text-quiet">Huwag maglagay ng totoong impormasyon sa kalusugan.</p>
        <StartDemo label="Susunod" />
      </div>
    </PatientScreen>
  );
}
