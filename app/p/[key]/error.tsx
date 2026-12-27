"use client";

import { Name, PatientScreen } from "@/components/patient/PatientScreen";

/** The saved consult can't be reached. Help still works, because it needs no server. */
export default function PatientError() {
  return (
    <PatientScreen start={<Name />} feeling="listen">
      <h2 className="text-[26px] leading-[1.24]">I can’t open this right now.</h2>
      <p className="mt-2 mb-6 text-[18px]">The problem is on our side, not yours. Help still works at the top.</p>
      <button type="button" className="btn-main mt-auto" onClick={() => location.reload()}>
        Try again
      </button>
    </PatientScreen>
  );
}
