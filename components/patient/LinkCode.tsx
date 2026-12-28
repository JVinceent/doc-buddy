"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { LinkView } from "@/lib/types";
import { useLive } from "../useLive";
import { Back } from "./Back";
import { PatientGone } from "./PatientGone";
import { PatientScreen } from "./PatientScreen";

/** The code for a doctor on another device. Once she has typed it in, the consult opens by itself. */
export function LinkCode({ patientKey, first }: { patientKey: string; first: LinkView }) {
  const { view, link, act } = useLive<LinkView>(`/api/p/${patientKey}/link`, first);
  const router = useRouter();

  useEffect(() => {
    if (view.joined) router.replace(`/p/${patientKey}`);
  }, [view.joined, patientKey, router]);

  if (link === "gone") return <PatientGone />;
  return (
    <PatientScreen start={<Back href={`/p/${patientKey}/talk`} />} feeling={view.joined ? "happy" : "welcome"}>
      {view.code ? (
        <>
          <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Give this code to your doctor.</h1>
          <p aria-label={view.code.split("").join(" ")} className="mt-5 rounded-[20px] bg-page py-4 text-center font-title text-[34px] font-bold tracking-[0.12em]">
            {view.code.slice(0, 3)} {view.code.slice(3)}
          </p>
          <p className="mt-4 text-[18px]">On her Home, she taps “Join with a code”. It works once, for ten minutes.</p>
          <p role="status" className="mt-auto pt-4 text-quiet">
            Waiting for Dra. Cruz
          </p>
        </>
      ) : view.joined ? (
        <h1 role="status" className="text-[26px] leading-[1.24] tracking-[-0.01em]">
          Dra. Cruz is here.
        </h1>
      ) : (
        <>
          <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Your code has run out.</h1>
          <p className="mt-2.5 text-[18px]">I can make a new one for you.</p>
          <button type="button" className="btn-main mt-auto" onClick={() => act("new")}>
            Get a new code
          </button>
        </>
      )}
    </PatientScreen>
  );
}
