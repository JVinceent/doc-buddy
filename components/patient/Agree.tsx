"use client";

import type { PatientView } from "@/lib/types";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { Back } from "./Back";
import { PatientScreen } from "./PatientScreen";

const CLOSE = "528 -38 1051 1186";

export function Agree({ patientKey, view, act }: { patientKey: string; view: PatientView; act: Live<PatientView>["act"] }) {
  const back = <Back href={view.hasPlan ? `/p/${patientKey}/talk` : "/"} leave />;
  if (view.patientAgreed === false) {
    return (
      <PatientScreen start={back} viewBox={CLOSE}>
        <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Salamat sa pagsabi, Mika.</h1>
        <p className="mt-2.5 text-[18px]">Hindi ako makikinig, at wala akong isinulat. Si Dra. Cruz pa rin ang kausap mo.</p>
      </PatientScreen>
    );
  }

  if (view.patientAgreed) {
    return (
      <PatientScreen start={back} viewBox={CLOSE} feeling="happy">
        <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Salamat, Mika!</h1>
        <p className="mt-2.5 text-[18px]" role="status">
          Hinihintay na lang natin si Dra. Cruz.
        </p>
      </PatientScreen>
    );
  }

  return (
    <PatientScreen start={back} viewBox={CLOSE} feeling="listen">
      <h1 className="text-[26px] text-wrap leading-[1.24] tracking-[-0.01em]">Okay lang bang makinig&nbsp;ako?</h1>
      <p className="mt-2.5 text-[18px]">AI ako, hindi doktor. Isusulat ko ang sabi ni Doc para sa ’yo, at puwede mo akong i-pause.</p>
      <p className={`mt-5 mb-5 flex short:mt-3 short:mb-3 items-center gap-3 ${view.doctorAgreed ? "" : "text-quiet"}`} aria-live="polite">
        <Tick done={view.doctorAgreed} />
        {view.doctorAgreed ? "Pumayag na si Dra. Cruz" : "Hinihintay pa si Dra. Cruz"}
      </p>
      <button type="button" className="btn-main mt-auto" onClick={() => act("agree")}>
        Oo, makinig ka
      </button>
      <button type="button" className="btn-text mt-1.5" onClick={() => act("decline")}>
        Huwag muna
      </button>
    </PatientScreen>
  );
}
