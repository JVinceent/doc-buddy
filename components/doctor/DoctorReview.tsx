"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { reviewTitle } from "@/lib/review";
import { dangerIn } from "@/lib/safety";
import { type Draft, PARTS, type DoctorView, type PlanText, type ReviewPart } from "@/lib/types";
import { Face } from "../Face";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { DoctorScreen } from "./DoctorScreen";
import { PART_NAMES } from "./labels";
import { Said } from "./Said";
import { SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

/** First what Mika understood, then the plan. She always reads the plan before it goes to Mika. */
export function DoctorReview({ view, draft, act }: { view: DoctorView; draft: Draft | null; act: Act }) {
  const [plan, setPlan] = useState<"closed" | "read" | "edit">("closed");
  if (plan !== "closed") return <PlanScreen view={view} draft={draft} editing={plan === "edit"} back={() => setPlan("closed")} act={act} />;

  const having = (result: ReviewPart["check"]["result"]) => view.review.filter((item) => item.check.result === result);
  const checking = having("checking");
  const unchecked = having("unchecked");
  const open = [...checking, ...having("repeat"), ...unchecked];
  // After she explains one part again, her new words stay beside the doctor's.
  const again = open.length ? undefined : view.review.find((item) => item.part === view.askedAgain);
  const known = having("clear").filter((item) => item !== again);

  // One label on the page is enough, so the ticks carry it only when the cards don't.
  const labelTicks = !view.sampleMode && ![...open, again].some((item) => item?.check.sample);

  const knows = {
    medicine: "Knows how to take the medicine",
    help: "Knows when to get help",
    visit: view.visitWhen ? `Knows the next visit, ${view.visitWhen}` : "Knows the next visit",
  };

  return (
    <DoctorScreen sampleMode={view.sampleMode} title={reviewTitle(view.review)}>
      {checking.length > 0 && <p className="-mt-4 mb-7 text-[18px]">This takes a few seconds. You can already read what she said.</p>}
      {unchecked.length > 0 && !checking.length && (
        <p className="-mt-4 mb-7 text-[18px]">Where it says “Not checked yet”, please compare Mika’s words with yours.</p>
      )}

      {/* Only the first one gets the main button. A new round starts fresh, so the key holds the round. */}
      {open.map((item, i) => (
        <Compare
          key={`${view.round}-${item.part}-${item.check.result}`}
          item={item}
          named={open.length > 1}
          main={i === 0}
          labelled={!view.sampleMode}
          approve={() => setPlan("read")}
          act={act}
        />
      ))}

      {!open.length && (
        <>
          {again && <BothSaid item={again} labelled={!view.sampleMode} />}
          <div className={`flex flex-wrap items-center gap-x-6 gap-y-5 ${again ? "mt-8" : ""}`}>
            <Face feeling="happy" className="size-24" />
            <p className="flex-[1_1_300px] text-[19px]">{again && "That did it. "}Nothing reaches Mika until you approve it.</p>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <button type="button" className="btn-main" onClick={() => setPlan("read")}>
                Approve the plan
              </button>
              <button type="button" className="btn-text" onClick={() => setPlan("edit")}>
                Edit
              </button>
            </div>
          </div>
        </>
      )}

      {known.length > 0 && (
        <ul className="mt-12 flex flex-wrap gap-x-10 gap-y-3">
          {known.map((item) => (
            <li key={item.part} className="flex items-center gap-3">
              <Tick />
              {knows[item.part]}
              {item.check.sample && labelTicks && <SampleTag />}
            </li>
          ))}
        </ul>
      )}
    </DoctorScreen>
  );
}

const SampleTag = () => <span className="rounded-full bg-rest px-2.5 py-0.5 text-[14px] whitespace-nowrap text-ink">Sample result</span>;

/** A good answer to "when would you get help?" can hold the same words as a danger sign. */
const Danger = ({ item }: { item: ReviewPart }) =>
  item.danger && <DangerNote expected={item.part === "help" && dangerIn(item.answer) === "self"} />;

/** What the doctor said beside what Mika said. `labelled` marks a saved result that was not a live check. */
function BothSaid({ item, labelled }: { item: ReviewPart; labelled: boolean }) {
  const { result, sample } = item.check;
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Said title="You said" text={item.said || "Doc Buddy could not find your exact words for this part."} />
      <Said title="Mika said back" text={`“${item.answer}”`}>
        {(result === "checking" || result === "unchecked") && (
          <span className="rounded-full bg-page px-3 py-0.5 text-[14px] font-semibold">{result === "checking" ? "Checking" : "Not checked yet"}</span>
        )}
        {sample && labelled && <SampleTag />}
      </Said>
    </div>
  );
}

type CompareProps = { item: ReviewPart; named: boolean; main: boolean; labelled: boolean; approve: () => void; act: Act };

/** One part to go over, with a line to explain it again. */
function Compare({ item, named, main, labelled, approve, act }: CompareProps) {
  const { suggestion, result, title } = item.check;
  const [line, setLine] = useState(suggestion ?? "");
  const words = line.trim();
  const id = `again-${item.part}`;

  return (
    <section className="mb-10 last-of-type:mb-0" aria-label={PART_NAMES[item.part]}>
      {named && <h2 className="mb-3 text-[21px]">{title ?? PART_NAMES[item.part]}</h2>}
      <BothSaid item={item} labelled={labelled} />
      <Danger item={item} />

      {result !== "checking" && (
        <form
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (words) void act("repeat", { part: item.part, text: words });
          }}
        >
          <Face feeling="listen" className="size-24" />
          <div className="flex-[1_1_300px] text-[19px] wrap-anywhere">
            {suggestion ? (
              <p>
                You could say: <strong>“{suggestion}”</strong>
              </p>
            ) : (
              <>
                <label htmlFor={id}>Explain it again in your own words:</label>
                <textarea id={id} rows={2} maxLength={MAX_TEXT} value={line} onChange={(event) => setLine(event.target.value)} className="field mt-2 bg-white" />
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button type="submit" className={main ? "btn-main" : "btn-soft min-h-14 rounded-[28px] bg-white disabled:text-quiet"} disabled={!words}>
              Ask Mika again
            </button>
            {main && (
              <button type="button" className="btn-text" onClick={approve}>
                Approve anyway
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

type PlanScreenProps = { view: DoctorView; draft: Draft | null; editing: boolean; back: () => void; act: Act };

/** The second step: any words to ask Mika about, then the plan and the one button that sends it. */
function PlanScreen({ view, draft, editing, back, act }: PlanScreenProps) {
  const worrying = view.review.filter((item) => item.danger);
  return (
    <DoctorScreen sampleMode={view.sampleMode} title="The plan Mika will get">
      {worrying.map((item) => (
        <section key={item.part} className="card mb-4 wrap-anywhere">
          <p className="text-[16px] font-semibold text-quiet">Mika said</p>
          <p className="text-[18px]">“{item.answer}”</p>
          <Danger item={item} />
        </section>
      ))}
      {draft ? (
        <Plan draft={draft} asked={view.answered} labelled={!view.sampleMode} editing={editing} back={back} act={act} />
      ) : (
        <div className="card">
          <p className="text-[18px]" role="status">
            Doc Buddy is writing the plan from what you said.
          </p>
          <button type="button" className="btn-text mt-3" onClick={back}>
            Back
          </button>
        </div>
      )}
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}

type PlanProps = { draft: Draft; asked: DoctorView["answered"]; labelled: boolean; editing: boolean; back: () => void; act: Act };

/** Nothing here reaches Mika until the doctor approves it. */
function Plan({ draft, asked, labelled, editing, back, act }: PlanProps) {
  const now = { ...draft.text, talked: draft.talked ?? "" };
  const [edit, setEdit] = useState<(PlanText & { talked: string }) | null>(editing ? now : null);
  const [busy, setBusy] = useState(false);
  const complete = PARTS.every((part) => draft.text[part].trim());
  const ready = edit !== null && PARTS.every((part) => edit[part].trim());

  return (
    <section className="card" aria-label="The plan">
      <p className="flex flex-wrap items-center gap-2 text-[16px] text-quiet">Mika can’t see this until you approve it. {draft.sample && labelled && <SampleTag />}</p>

      <dl className="mt-4 flex flex-col gap-4 text-[18px]">
        <div>
          <dt className="text-[16px] font-semibold text-quiet">{edit ? <label htmlFor="plan-talked">What you talked about</label> : "What you talked about"}</dt>
          <dd className="wrap-anywhere">
            {edit ? (
              <textarea id="plan-talked" rows={2} maxLength={MAX_TEXT} value={edit.talked} onChange={(event) => setEdit({ ...edit, talked: event.target.value })} className="field mt-1" />
            ) : (
              draft.talked || <em>Left out.</em>
            )}
            <p className="mt-0.5 text-[16px] text-quiet">Someone else may see Mika’s phone, so keep private things out. {edit && "Leave it empty to skip it."}</p>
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
            </dd>
          </div>
        ))}
        {asked.map((item, i) => (
          <div key={i} className="wrap-anywhere">
            <dt className="text-[16px] font-semibold text-quiet">Mika asked: “{item.text}”</dt>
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
              Approve and send to Mika
            </button>
            <button type="button" className="btn-text" onClick={() => setEdit(now)}>
              Edit
            </button>
            <button type="button" className="btn-text" onClick={back}>
              Back
            </button>
          </>
        )}
      </div>
    </section>
  );
}
