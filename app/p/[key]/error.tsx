"use client";

import { Name, PatientScreen } from "@/components/patient/PatientScreen";

/** The saved consult can't be reached. Tulong still works, because it needs no server. */
export default function PatientError() {
  return (
    <PatientScreen start={<Name />} feeling="listen">
      <h2 className="text-[26px] leading-[1.24]">Hindi ko mabuksan ngayon.</h2>
      <p className="mt-2 mb-6 text-[18px]">May problema sa server namin, hindi sa ’yo. Bukas pa rin ang Tulong sa itaas.</p>
      <button type="button" className="btn-main mt-auto" onClick={() => location.reload()}>
        Subukan ulit
      </button>
    </PatientScreen>
  );
}
