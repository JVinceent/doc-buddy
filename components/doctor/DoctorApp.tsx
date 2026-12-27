"use client";

import type { DoctorView } from "@/lib/types";
import { Tick } from "../icons";
import { useLive } from "../useLive";
import { DoctorCall } from "./DoctorCall";
import { DoctorGone } from "./DoctorGone";
import { DoctorScreen } from "./DoctorScreen";
import { SavedQuestions } from "./SavedQuestions";

export function DoctorApp({ doctorKey, first }: { doctorKey: string; first: DoctorView }) {
  const { view, link, act } = useLive<DoctorView>(`/api/d/${doctorKey}`, first);
  if (link === "gone") return <DoctorGone />;

  return (
    <>
      {view.stage === "agree" && <DoctorAgree view={view} agree={() => act("agree")} />}
      {view.stage === "call" && view.call && <DoctorCall view={view} call={view.call} act={act} />}
      {view.stage === "explain" && (
        <DoctorScreen title="The call is wrapped up.">
          <p className="card text-[18px]">Doc Buddy will ask Mia to explain the plan back. Please stay on the call.</p>
          <SavedQuestions saved={view.saved} />
        </DoctorScreen>
      )}
      {link === "lost" && (
        <p role="status" className="fixed inset-x-4 bottom-4 mx-auto max-w-[440px] rounded-[20px] bg-ink px-5 py-3 text-center text-white">
          The connection dropped. Trying again.
        </p>
      )}
    </>
  );
}

function DoctorAgree({ view, agree }: { view: DoctorView; agree: () => void }) {
  if (view.patientAgreed === false) {
    return (
      <DoctorScreen title="Mia would rather go without Doc Buddy today.">
        <p className="card text-[18px]">No notes were taken. You can carry on with the consult as usual.</p>
      </DoctorScreen>
    );
  }
  return (
    <DoctorScreen title="Let Doc Buddy take notes for this consult?">
      <div className="card">
        <p className="text-[18px]">
          Doc Buddy is an AI, not a doctor. She writes down what you say, passes on Mia’s questions, and asks Mia to explain the plan back. Nothing reaches Mia
          until you approve it.
        </p>
        <p className={`mt-5 mb-6 flex items-center gap-3 ${view.patientAgreed ? "" : "text-quiet"}`} aria-live="polite">
          <Tick done={view.patientAgreed === true} />
          {view.patientAgreed ? "Mia has agreed" : "Waiting for Mia to agree"}
        </p>
        {view.doctorAgreed ? (
          <p className="flex items-center gap-3">
            <Tick /> You have agreed. The call starts when Mia does too.
          </p>
        ) : (
          <button type="button" className="btn-main" onClick={agree}>
            Yes, take notes
          </button>
        )}
      </div>
    </DoctorScreen>
  );
}
