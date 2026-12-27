"use client";

import type { PatientView } from "@/lib/types";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { Name, PatientScreen } from "./PatientScreen";

export function Agree({ view, act }: { view: PatientView; act: Live<PatientView>["act"] }) {
  if (view.patientAgreed === false) {
    return (
      <PatientScreen start={<Name />}>
        <h2 className="text-[26px] leading-[1.24]">Salamat sa pagsabi, Mia.</h2>
        <p className="mt-2 text-[18px]">Hindi ako makikinig, at wala akong isinulat. Si Dra. Cruz pa rin ang kausap mo.</p>
      </PatientScreen>
    );
  }

  if (view.patientAgreed) {
    return (
      <PatientScreen start={<Name />} feeling="happy">
        <h2 className="text-[26px] leading-[1.24]">Salamat, Mia!</h2>
        <p className="mt-2 text-[18px]" role="status">
          Hinihintay na lang natin si Dra. Cruz.
        </p>
      </PatientScreen>
    );
  }

  return (
    <PatientScreen start={<Name />} feeling="listen">
      <h2 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Okay lang bang makinig ako?</h2>
      <p className="mt-2 text-[18px]">AI ako, hindi doktor. Isusulat ko ang sabi ni Doc para sa ’yo, at puwede mo akong i-pause.</p>
      <p className={`mt-4 mb-6 flex items-center gap-3 ${view.doctorAgreed ? "" : "text-quiet"}`} aria-live="polite">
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
