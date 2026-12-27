"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { reviewTitle } from "@/lib/review";
import { dangerIn } from "@/lib/safety";
import { type Draft, PARTS, type DoctorView, type Part, type PlanText, type ReviewPart } from "@/lib/types";
import { Face } from "../Face";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { DoctorScreen } from "./DoctorScreen";
import { PART_NAMES } from "./labels";
import { SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

export function DoctorReview({ view, draft, act }: { view: DoctorView; draft: Draft | null; act: Act }) {
  const open = [
    ...view.review.filter((item) => item.check.result === "checking"),
    ...view.review.filter((item) => item.check.result === "repeat"),
    ...view.review.filter((item) => item.check.result === "unchecked"),
  ];
  const clear = view.review.filter((item) => item.check.result === "clear");
  const repeats = open.some((item) => item.check.result === "repeat");
  const checking = open.some((item) => item.check.result === "checking");
  const unchecked = open.some((item) => item.check.result === "unchecked");

  return (
    <DoctorScreen sampleMode={view.sampleMode} title={reviewTitle(view.review.map((item) => item.check.result))}>
      {checking && <p className="-mt-4 mb-7 text-[18px]">This takes a few seconds. You can already read what she said.</p>}
      {unchecked && !checking && <p className="-mt-4 mb-7 text-[18px]">Where it says “Not checked yet”, please compare Mia’s words with yours.</p>}

      {/* Only the first one gets the main button. A new round starts fresh, so the key holds the round. */}
      {open.map((item, i) => (
        <Compare key={`${view.round}-${item.part}-${item.check.result}`} item={item} named={open.length > 1} main={i === 0 && repeats} act={act} />
      ))}
      {!open.length && (
        <div className="flex items-center gap-6">
          <Face feeling="happy" className="size-24" />
          <p className="text-[19px]">Nothing reaches Mika until you approve it.</p>
        </div>
      )}

      <ul className="mt-12 flex flex-wrap items-start gap-x-10 gap-y-4">
        {clear.map((item) => (
          <li key={item.part} className="flex max-w-[440px] gap-3">
            <Tick />
            <div className="min-w-0 wrap-anywhere">
              <p>
                {KNOWS[item.part]} {item.check.sample && <SampleTag />}
              </p>
              <p className="text-[16px] text-quiet">“{item.answer}”</p>
              {item.danger && <DangerNote expected={item.part === "help" && dangerIn(item.answer) === "self"} />}
            </div>
          </li>
        ))}
        {open.map(
          ({ part, check }) =>
            check.result === "repeat" &&
            check.note && (
              <li key={part} className="flex items-center gap-3">
                <span aria-hidden="true" className="size-[26px] flex-none rounded-full bg-press" />
                Worth repeating: {check.note}
              </li>
            ),
        )}
      </ul>

      {draft ? (
        <Plan draft={draft} asked={view.answered} askAgain={repeats} checking={checking} act={act} />
      ) : (
        <p className="card mt-8 text-[18px]" role="status">
          Doc Buddy is writing the plan from what you said.
        </p>
      )}
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}

const KNOWS: Record<Part, string> = {
  medicine: "Knows how to take the medicine",
  help: "Knows when to get help",
  visit: "Knows the next visit",
};

const SampleTag = () => <span className="rounded-full bg-rest px-2.5 py-0.5 text-[14px] whitespace-nowrap text-ink">Sample result</span>;

/** She reads the whole plan before it goes to Mika, so this takes her to it. */
function goToPlan() {
  const button = document.getElementById("approve");
  button?.scrollIntoView({ block: "center" });
  button?.focus();
}

/** What the doctor said beside what Mika said, and a line to explain it again. */
function Compare({ item, named, main, act }: { item: ReviewPart; named: boolean; main: boolean; act: Act }) {
  const { suggestion, result, sample } = item.check;
  const [line, setLine] = useState(suggestion ?? "");
  const [writing, setWriting] = useState(!suggestion);
  const words = line.trim();
  const id = `again-${item.part}`;
  const checking = result === "checking";

  return (
    <section className="mb-10 last-of-type:mb-0" aria-label={PART_NAMES[item.part]}>
      {named && <h2 className="mb-3 text-[21px]">{PART_NAMES[item.part]}</h2>}
      <div className="grid gap-4 md:grid-cols-2">
        <Said title="You said" text={item.said || "Doc Buddy could not find your exact words for this part."} />
        <Said title="Mika said back" text={`“${item.answer}”`}>
          {result !== "repeat" && <span className="rounded-full bg-page px-3 py-0.5 text-[14px] font-semibold">{checking ? "Checking" : "Not checked yet"}</span>}
          {sample && <SampleTag />}
        </Said>
      </div>
      {item.danger && <DangerNote expected={item.part === "help" && dangerIn(item.answer) === "self"} />}

      {!checking && (
        <form
          className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            if (words) void act("repeat", { part: item.part, text: words });
          }}
        >
          <Face feeling="listen" className="size-24" />
          <div className="flex-[1_1_300px] text-[19px] wrap-anywhere">
            {writing ? (
              <>
                <label htmlFor={id}>{suggestion ? "Say it in your own words:" : "Explain it again in your own words:"}</label>
                <textarea id={id} rows={2} maxLength={MAX_TEXT} value={line} onChange={(event) => setLine(event.target.value)} className="field mt-2 bg-white" />
              </>
            ) : (
              <p>
                You could say: <strong>“{line}”</strong>{" "}
                <button type="button" className="btn-text min-h-8" onClick={() => setWriting(true)}>
                  Change
                </button>
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button type="submit" className={main ? "btn-main" : "btn-soft min-h-14 rounded-[28px] bg-white disabled:text-quiet"} disabled={!words}>
              Ask Mika again
            </button>
            {main && (
              <button type="button" className="btn-text" onClick={goToPlan}>
                Approve anyway
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}

function Said({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-[28px] bg-white px-8 pt-7 pb-8 max-sm:px-6">
      <div className="flex min-h-6 flex-wrap items-center gap-2">
        <h3 className="mr-1 font-body text-[16px] font-semibold text-quiet">{title}</h3>
        {children}
      </div>
      <p className="mt-3 max-h-[300px] overflow-y-auto font-title text-[23px] leading-[1.38] font-bold wrap-anywhere">{text}</p>
    </div>
  );
}

/** The plan Mika will get. Nothing here reaches her until the doctor approves it. */
type PlanProps = { draft: Draft; asked: DoctorView["answered"]; askAgain: boolean; checking: boolean; act: Act };

function Plan({ draft, asked, askAgain, checking, act }: PlanProps) {
  const [edit, setEdit] = useState<PlanText | null>(null);
  const [busy, setBusy] = useState(false);
  const complete = PARTS.every((part) => draft.text[part].trim());
  const ready = edit !== null && PARTS.every((part) => edit[part].trim());

  return (
    <section className="card mt-10" aria-label="The plan">
      <h2 className="text-[21px]">The plan Mika will get {draft.sample && <SampleTag />}</h2>
      <p className="mt-1 text-[16px] text-quiet">Mika can’t see this until you approve it.</p>

      <dl className="mt-4 flex flex-col gap-4 text-[18px]">
        {PARTS.map((part) => (
          <div key={part}>
            <dt className="text-[16px] font-semibold text-quiet">
              <label htmlFor={`plan-${part}`}>{PART_NAMES[part]}</label>
            </dt>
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
            <button
              id="approve"
              type="button"
              className={askAgain ? "btn-soft min-h-14 rounded-[28px]" : "btn-main"}
              disabled={!complete || checking}
              onClick={() => act("approve")}
            >
              Approve the plan
            </button>
            <button type="button" className="btn-text" onClick={() => setEdit(draft.text)}>
              Edit
            </button>
          </>
        )}
      </div>
    </section>
  );
}
