"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { PatientView } from "@/lib/types";
import { useName } from "../NameProvider";
import { Steps } from "../Steps";
import { useLive } from "../useLive";
import { Agree } from "./Agree";
import { Call } from "./Call";
import { Explain } from "./Explain";
import { PatientGone } from "./PatientGone";
import { Name, PatientScreen } from "./PatientScreen";

export function PatientApp({ patientKey, first }: { patientKey: string; first: PatientView }) {
  const live = useLive<PatientView>(`/api/p/${patientKey}`, first);
  const router = useRouter();
  const approved = live.view.stage === "approved";

  // Today opens by itself, with the new plan, once the doctor approves it.
  useEffect(() => {
    if (!approved) return;
    // Drops any page that was loaded early with the plan before this one.
    router.refresh();
    router.replace(`/p/${patientKey}/today`);
  }, [approved, patientKey, router]);

  if (live.link === "gone") return <PatientGone />;

  return (
    <>
      <Screen patientKey={patientKey} {...live} />
      {live.link === "lost" && (
        <p role="status" className="fixed inset-x-4 bottom-4 mx-auto max-w-[440px] rounded-[20px] bg-ink px-5 py-3 text-center text-white">
          The connection dropped. Trying again.
        </p>
      )}
    </>
  );
}

function Screen({ patientKey, view, act }: { patientKey: string } & Pick<ReturnType<typeof useLive<PatientView>>, "view" | "act">) {
  const name = useName();
  if (view.stage === "agree") return <Agree patientKey={patientKey} view={view} act={act} />;
  if (view.stage === "call") return <Call view={view} act={act} />;
  if (view.stage === "explain" && view.asking) return <Explain view={view} asking={view.asking} act={act} />;
  if (view.stage === "approved") {
    return (
      <PatientScreen start={<Name />} feeling="happy" sampleMode={view.sampleMode}>
        <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">All set, {name}!</h1>
        <p className="mt-2 text-[18px]">Dra. Cruz approved your plan.</p>
      </PatientScreen>
    );
  }
  return (
    <PatientScreen start={<Name />} feeling="happy" sheet={300} sampleMode={view.sampleMode}>
      <Steps side="mia" now={view.stage === "review" ? 2 : 1} />
      <h1 className="mt-6 text-[26px] leading-[1.24] tracking-[-0.01em]">Thank you, {name}.</h1>
      <p className="mt-2 text-[18px]" role="status">
        {view.stage === "review" ? "Doc is reading the plan now. You’ll get it here once it’s approved." : "Doc is looking at your answer. Just stay on the call."}
      </p>
    </PatientScreen>
  );
}
