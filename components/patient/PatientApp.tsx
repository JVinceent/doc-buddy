"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { PatientView } from "@/lib/types";
import { QuietHelp } from "../help/HelpProvider";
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
          Nawala ang koneksiyon. Sinusubukan ko ulit.
        </p>
      )}
    </>
  );
}

function Screen({ patientKey, view, act }: { patientKey: string } & Pick<ReturnType<typeof useLive<PatientView>>, "view" | "act">) {
  if (view.stage === "agree") return <Agree patientKey={patientKey} view={view} act={act} />;
  if (view.stage === "call" && view.call) return <Call view={view} call={view.call} act={act} />;
  if (view.stage === "explain" && view.asking) return <Explain view={view} asking={view.asking} act={act} />;
  if (view.stage === "approved") {
    return (
      <PatientScreen start={<Name />} feeling="happy" sampleMode={view.sampleMode}>
        <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Ayos, Mika!</h1>
        <p className="mt-2 text-[18px]">Inaprubahan na ni Dra. Cruz ang plano mo.</p>
      </PatientScreen>
    );
  }
  return (
    <PatientScreen start={<Name />} feeling="happy" sampleMode={view.sampleMode}>
      <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Salamat, nasulat ko na.</h1>
      <p className="mt-2 mb-4 text-[18px]" role="status">
        Tinitingnan na ni Doc ang plano mo. Dito ka lang muna, Mika.
      </p>
      {view.offerHelp && <QuietHelp about={view.offerHelp} />}
    </PatientScreen>
  );
}
