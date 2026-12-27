"use client";

import Link from "next/link";
import { type DoctorView, PARTS } from "@/lib/types";
import { Tick } from "../icons";
import { useLive } from "../useLive";
import { DoctorCall } from "./DoctorCall";
import { DoctorExplain } from "./DoctorExplain";
import { DoctorGone } from "./DoctorGone";
import { DoctorReview } from "./DoctorReview";
import { DoctorScreen } from "./DoctorScreen";
import { PART_NAMES } from "./labels";
import { AnsweredQuestions, SavedQuestions } from "./SavedQuestions";

export function DoctorApp({ doctorKey, first }: { doctorKey: string; first: DoctorView }) {
  const { view, link, act } = useLive<DoctorView>(`/api/d/${doctorKey}`, first);
  if (link === "gone") return <DoctorGone />;

  return (
    <>
      {view.stage === "agree" && <DoctorAgree view={view} doctorKey={doctorKey} agree={() => act("agree")} />}
      {view.stage === "call" && view.call && <DoctorCall view={view} call={view.call} act={act} />}
      {view.stage === "explain" && <DoctorExplain view={view} act={act} />}
      {view.stage === "review" && <DoctorReview view={view} act={act} />}
      {view.stage === "approved" && view.approved && (
        <DoctorScreen title="Approved. Mika has the plan." sampleMode={view.sampleMode}>
          <section className="card mb-4 flex flex-wrap items-center justify-between gap-4" aria-live="polite">
            <p className="text-[18px]">
              {!view.shared ? (
                "Mika has not shared any notes yet."
              ) : view.shared.pains?.some((pain) => pain.urgent) ? (
                <strong className="text-danger">Mika has shared an urgent pain note with you.</strong>
              ) : (
                "Mika has shared her notes with you."
              )}
            </p>
            {view.shared && (
              <Link href={`/d/${doctorKey}/summary`} className="btn-main">
                Open the summary
              </Link>
            )}
          </section>
          <dl className="card flex flex-col gap-4 text-[18px]">
            {PARTS.map((part) => (
              <div key={part} className="wrap-anywhere">
                <dt className="text-[16px] font-semibold text-quiet">{PART_NAMES[part]}</dt>
                <dd>{view.approved?.plan[part]}</dd>
              </div>
            ))}
          </dl>
          <AnsweredQuestions answered={view.questions} />
          <SavedQuestions saved={view.saved} />
          <BackHome doctorKey={doctorKey} />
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

/** "_top" leaves the side-by-side view too, instead of opening Home inside it. */
const BackHome = ({ doctorKey }: { doctorKey: string }) => (
  <Link href={`/d/${doctorKey}/home`} target="_top" className="btn-main mt-6 w-fit">
    Back to Home
  </Link>
);

function DoctorAgree({ view, doctorKey, agree }: { view: DoctorView; doctorKey: string; agree: () => void }) {
  if (view.patientAgreed === false) {
    return (
      <DoctorScreen title="Mika would rather go without Doc Buddy today.">
        <p className="card text-[18px]">No notes were taken. You can carry on with the consult as usual.</p>
        <BackHome doctorKey={doctorKey} />
      </DoctorScreen>
    );
  }
  return (
    <DoctorScreen title="Let Doc Buddy take notes for this consult?">
      <div className="card">
        <p className="text-[18px]">
          Doc Buddy is an AI, not a doctor. She writes down what you say, passes on Mika’s questions, and asks Mika to explain the plan back. Nothing reaches Mika
          until you approve it.
        </p>
        <p className={`mt-5 mb-6 flex items-center gap-3 ${view.patientAgreed ? "" : "text-quiet"}`} aria-live="polite">
          <Tick done={view.patientAgreed === true} />
          {view.patientAgreed ? "Mika has agreed" : "Waiting for Mika to agree"}
        </p>
        {view.doctorAgreed ? (
          <p className="flex items-center gap-3">
            <Tick /> You have agreed. Doc Buddy starts when Mika does too.
          </p>
        ) : (
          <button type="button" className="btn-main" onClick={agree}>
            Yes, take notes
          </button>
        )}
      </div>
      {view.shared && (
        <Link href={`/d/${doctorKey}/summary`} className="btn-text mt-4">
          See Mika’s last 14 days
        </Link>
      )}
    </DoctorScreen>
  );
}
