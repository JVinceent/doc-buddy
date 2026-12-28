"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { dangerIn } from "@/lib/safety";
import { type DoctorView, type Draft, PARTS, type PlanText } from "@/lib/types";
import { useName } from "../NameProvider";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { DoctorScreen } from "./DoctorScreen";
import { PART_NAMES } from "./labels";
import { SampleTag } from "./Said";
import { SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

/** The last step: any words to ask Mika about, then the whole plan and the one button that sends it. */
export function DoctorReview({ view, act }: { view: DoctorView; act: Act }) {
  const name = useName();
  return (
    <DoctorScreen step={2} sampleMode={view.sampleMode} title={`The plan ${name} will get`}>
      {view.review
        .filter((item) => item.danger)
        .map((item) => (
          <section key={item.part} className="card mb-4 wrap-anywhere">
            <p className="text-[16px] font-semibold text-quiet">{name} said</p>
            <p className="text-[18px]">“{item.answer}”</p>
            <DangerNote expected={item.part === "help" && dangerIn(item.answer) === "self"} />
          </section>
        ))}
      {view.draft ? (
        <Plan draft={view.draft} view={view} act={act} />
      ) : (
        <p className="card text-[18px]" role="status">
          Doc Buddy is writing the plan from what you said.
        </p>
      )}
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}

/** Nothing here reaches Mika until the doctor approves it. */
function Plan({ draft, view, act }: { draft: Draft; view: DoctorView; act: Act }) {
  const name = useName();
  const now = { ...draft.text, talked: draft.talked ?? "" };
  const [edit, setEdit] = useState<(PlanText & { talked: string }) | null>(null);
  const [busy, setBusy] = useState(false);
  const complete = PARTS.every((part) => draft.text[part].trim());
  const unclear = view.review.filter((item) => item.check.result !== "clear").map((item) => item.part);
  const ready = edit !== null && PARTS.every((part) => edit[part].trim());

  return (
    <section className="card" aria-label="The plan">
      <p className="flex flex-wrap items-center gap-2 text-[16px] text-quiet">{name} can’t see this until you approve it. {draft.sample && !view.sampleMode && <SampleTag />}</p>

      <dl className="mt-4 flex flex-col gap-4 text-[18px]">
        <div>
          <dt className="text-[16px] font-semibold text-quiet">{edit ? <label htmlFor="plan-talked">What you talked about</label> : "What you talked about"}</dt>
          <dd className="wrap-anywhere">
            {edit ? (
              <textarea id="plan-talked" rows={2} maxLength={MAX_TEXT} value={edit.talked} onChange={(event) => setEdit({ ...edit, talked: event.target.value })} className="field mt-1" />
            ) : (
              draft.talked || <em>Left out.</em>
            )}
            <p className="mt-0.5 text-[16px] text-quiet">Someone else may see {name}’s phone, so keep private things out. {edit && "Leave it empty to skip it."}</p>
          </dd>
        </div>
        {PARTS.map((part) => (
          <div key={part}>
            <dt className="text-[16px] font-semibold text-quiet">{edit ? <label htmlFor={`plan-${part}`}>{PART_NAMES[part]}</label> : PART_NAMES[part]}</dt>
            <dd className="wrap-anywhere">
              {edit ? (
                <textarea
                  id={`plan-${part}`}
                  rows={2}
                  maxLength={MAX_TEXT}
                  value={edit[part]}
                  onChange={(event) => setEdit({ ...edit, [part]: event.target.value })}
                  className="field mt-1"
                />
              ) : (
                draft.text[part] || <em>Nothing yet. Please write this part.</em>
              )}
              {draft.said[part] ? (
                <p className="mt-0.5 text-[16px] text-quiet">You said: “{draft.said[part]}”</p>
              ) : (
                <p className="mt-1.5 w-fit rounded-[16px] bg-pale px-4 py-2 text-[16px] font-semibold text-press-dark">
                  Please check this part. Doc Buddy could not find these words in the call.
                </p>
              )}
              {unclear.includes(part) && <p className="mt-0.5 text-[16px] font-semibold text-press-dark">You moved on before {name} explained this part clearly.</p>}
            </dd>
          </div>
        ))}
        {view.questions.map((item, i) => (
          <div key={i} className="wrap-anywhere">
            <dt className="text-[16px] font-semibold text-quiet">{name} asked: “{item.text}”</dt>
            <dd>{item.answer}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        {edit ? (
          <>
            <button
              type="button"
              className="btn-main"
              disabled={!ready || busy}
              onClick={async () => {
                setBusy(true);
                if (await act("edit", edit)) setEdit(null);
                setBusy(false);
              }}
            >
              Save changes
            </button>
            <button type="button" className="btn-text" onClick={() => setEdit(null)}>
              Cancel
            </button>
          </>
        ) : (
          <>
            <button type="button" className="btn-main" disabled={!complete} onClick={() => act("approve")}>
              Approve and send to {name}
            </button>
            <button type="button" className="btn-text" onClick={() => setEdit(now)}>
              Edit
            </button>
          </>
        )}
      </div>
    </section>
  );
}
