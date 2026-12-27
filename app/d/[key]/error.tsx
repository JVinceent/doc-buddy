"use client";

import { DoctorScreen } from "@/components/doctor/DoctorScreen";

export default function DoctorError() {
  return (
    <DoctorScreen title="We can’t open this consult right now.">
      <p className="mb-6 text-[18px]">The problem is on our server.</p>
      <button type="button" className="btn-main w-fit" onClick={() => location.reload()}>
        Try again
      </button>
    </DoctorScreen>
  );
}
