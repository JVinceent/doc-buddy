"use client";

import type { PatientView } from "@/lib/types";
import { Tick } from "../icons";
import { useName } from "../NameProvider";
import type { Live } from "../useLive";
import { Back } from "./Back";
import { PatientScreen } from "./PatientScreen";

const CLOSE = "528 -38 1051 1186";

export function Agree({ patientKey, view, act }: { patientKey: string; view: PatientView; act: Live<PatientView>["act"] }) {
  const name = useName();
  const back = <Back href={view.hasPlan ? `/p/${patientKey}/talk` : "/"} leave />;
  if (view.patientAgreed === false) {
    return (
      <PatientScreen start={back} viewBox={CLOSE}>
        <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Thank you for telling me, {name}.</h1>
        <p className="mt-2.5 text-[18px]">I won’t listen, and I wrote nothing down. You can still talk to Dra. Cruz.</p>
      </PatientScreen>
    );
  }

  if (view.patientAgreed) {
    return (
      <PatientScreen start={back} viewBox={CLOSE} feeling="happy">
        <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Thank you, {name}!</h1>
        <p className="mt-2.5 text-[18px]" role="status">
          We’re just waiting for Dra. Cruz.
        </p>
      </PatientScreen>
    );
  }

  return (
    <PatientScreen start={back} viewBox={CLOSE} feeling="listen">
      <h1 className="text-[26px] text-wrap leading-[1.24] tracking-[-0.01em]">Is it okay if I&nbsp;listen?</h1>
      <p className="mt-2.5 text-[18px]">I’m an AI, not a doctor. I’ll write down what Doc says for you, and you can pause me.</p>
      <p className={`mt-5 mb-5 flex short:mt-3 short:mb-3 items-center gap-3 ${view.doctorAgreed ? "" : "text-quiet"}`} aria-live="polite">
        <Tick done={view.doctorAgreed} />
        {view.doctorAgreed ? "Dra. Cruz has agreed" : "Still waiting for Dra. Cruz"}
      </p>
      <button type="button" className="btn-main mt-auto" onClick={() => act("agree")}>
        Yes, you can listen
      </button>
      <button type="button" className="btn-text mt-1.5" onClick={() => act("decline")}>
        Not now
      </button>
    </PatientScreen>
  );
}
