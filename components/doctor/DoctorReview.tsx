"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { reviewTitle } from "@/lib/review";
import { PARTS, type DoctorView, type PlanText, type ReviewPart } from "@/lib/types";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { DoctorScreen } from "./DoctorScreen";
import { PART_NAMES } from "./labels";
import { SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

export function DoctorReview({ view, draft, act }: { view: DoctorView; draft: PlanText; act: Act }) {
  const open = [
    ...view.review.filter((item) => item.check.result === "repeat"),
    ...view.review.filter((item) => item.check.result === "unchecked"),
  ];
  const clear = view.review.filter((item) => item.check.result === "clear");
  const repeats = open.some((item) => item.check.result === "repeat");
  const unchecked = open.some((item) => item.check.result === "unchecked");

  return (
    <DoctorScreen sampleMode={view.sampleMode} title={reviewTitle(view.review.map((item) => item.check.result))}>
      {unchecked && <p className="-mt-3 mb-6 text-[18px]">Where it says “Not checked yet”, please compare Mia’s words with yours.</p>}

      {/* Only the first one gets the main button. A new round starts fresh, so the key holds the round. */}
      {open.map((item, i) => (
        <Compare key={`${view.round}-${item.part}`} item={item} main={i === 0 && repeats} act={act} />
      ))}

      {clear.length > 0 && (
        <ul className="mt-8 flex flex-col gap-4">
          {clear.map((item) => (
            <li key={item.part} className="flex gap-3">
              <Tick />
              <div className="min-w-0 wrap-anywhere">
                <p>
                  <strong>Clear:</strong> {PART_NAMES[item.part].toLowerCase()} {item.check.sample && <SampleTag />}
                </p>
                <p className="text-[16px] text-quiet">“{item.answer}”</p>
                {item.danger && <DangerNote expected={item.part === "help"} />}
              </div>
            </li>
          ))}
        </ul>
      )}

      <Plan draft={draft} asked={view.answered} askAgain={repeats} act={act} />
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}

const SampleTag = () => <span className="rounded-full bg-rest px-2.5 py-0.5 text-[14px] whitespace-nowrap text-ink">Sample result</span>;

/** What the doctor said beside what Mia said, and a line to explain it again. */
function Compare({ item, main, act }: { item: ReviewPart; main: boolean; act: Act }) {
  const [line, setLine] = useState(item.check.suggestion ?? "");
  const words = line.trim();
  const id = `again-${item.part}`;

  return (
    <section className="mb-8" aria-label={PART_NAMES[item.part]}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="mr-1 text-[21px]">{PART_NAMES[item.part]}</h2>
        {item.check.result === "repeat" ? (
          <span className="rounded-full bg-press px-3 py-0.5 text-[15px] font-semibold text-white">
            Worth repeating{item.check.note && `: ${item.check.note}`}
          </span>
        ) : (
          <span className="rounded-full bg-white px-3 py-0.5 text-[15px] font-semibold">Not checked yet</span>
        )}
        {item.check.sample && <SampleTag />}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Said title="You said" text={item.said} />
        <Said title="Mia said back" text={`“${item.answer}”`} />
      </div>
      {item.danger && <DangerNote expected={item.part === "help"} />}

      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          if (words) void act("repeat", { part: item.part, text: words });
        }}
      >
        <label htmlFor={id} className="block font-semibold">
          {item.check.suggestion ? "You could say this, or use your own words" : "Explain it again in your own words"}
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-3">
          <textarea
            id={id}
            rows={2}
            maxLength={MAX_TEXT}
            value={line}
            onChange={(event) => setLine(event.target.value)}
            className="field flex-[1_1_380px] bg-white"
          />
          <button type="submit" className={main ? "btn-main" : "btn-soft min-h-14 rounded-[28px] bg-white disabled:text-quiet"} disabled={!words}>
            Ask Mia again
          </button>
        </div>
      </form>
    </section>
  );
}

function Said({ title, text }: { title: string; text: string }) {
  return (
    <div className="card">
      <h3 className="font-body text-[16px] font-semibold text-quiet">{title}</h3>
      <p className="mt-2 max-h-[300px] overflow-y-auto font-title text-[21px] leading-[1.38] font-bold wrap-anywhere">{text}</p>
    </div>
  );
}

/** The plan Mia will get. Nothing here reaches her until the doctor approves it. */
function Plan({ draft, asked, askAgain, act }: { draft: PlanText; asked: DoctorView["answered"]; askAgain: boolean; act: Act }) {
  const [edit, setEdit] = useState<PlanText | null>(null);
  const [busy, setBusy] = useState(false);
  const ready = edit !== null && PARTS.every((part) => edit[part].trim());

  return (
    <section className="card mt-8" aria-label="The plan">
      <h2 className="text-[21px]">The plan Mia will get</h2>
      <p className="mt-1 text-[16px] text-quiet">Mia can’t see this until you approve it.</p>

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
                draft[part]
              )}
            </dd>
          </div>
        ))}
        {asked.map((item, i) => (
          <div key={i} className="wrap-anywhere">
            <dt className="text-[16px] font-semibold text-quiet">Mia asked: “{item.text}”</dt>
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
            <button type="button" className={askAgain ? "btn-soft" : "btn-main"} onClick={() => act("approve")}>
              {askAgain ? "Approve without asking again" : "Approve the plan"}
            </button>
            <button type="button" className="btn-text" onClick={() => setEdit(draft)}>
              Edit
            </button>
          </>
        )}
      </div>
    </section>
  );
}
