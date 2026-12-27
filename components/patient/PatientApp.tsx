"use client";

import type { PatientView } from "@/lib/types";
import { useLive } from "../useLive";
import { Agree } from "./Agree";
import { Call } from "./Call";
import { PatientGone } from "./PatientGone";
import { PatientScreen } from "./PatientScreen";

export function PatientApp({ patientKey, first }: { patientKey: string; first: PatientView }) {
  const live = useLive<PatientView>(`/api/p/${patientKey}`, first);
  if (live.link === "gone") return <PatientGone />;

  return (
    <>
      <Screen {...live} />
      {live.link === "lost" && (
        <p role="status" className="fixed inset-x-4 bottom-4 mx-auto max-w-[440px] rounded-[20px] bg-ink px-5 py-3 text-center text-white">
          Nawala ang koneksiyon. Sinusubukan ko ulit.
        </p>
      )}
    </>
  );
}

function Screen({ view, act }: Pick<ReturnType<typeof useLive<PatientView>>, "view" | "act">) {
  if (view.stage === "agree") return <Agree view={view} act={act} />;
  if (view.stage === "call" && view.call) return <Call view={view} call={view.call} act={act} />;
  return (
    <PatientScreen title="Doc Buddy" feeling="listen">
      <h2 className="text-[26px] leading-[1.24]">Sandali lang, Mia.</h2>
      <p className="mt-2 text-[18px]">Tapos na ang plano ni Doc. May itatanong ako sa ’yo maya-maya.</p>
    </PatientScreen>
  );
}
