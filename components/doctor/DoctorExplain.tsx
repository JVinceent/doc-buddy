"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { dangerIn } from "@/lib/safety";
import type { DoctorView, Part, ReviewPart } from "@/lib/types";
import { useName } from "../NameProvider";
import { Face } from "../Face";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { DoctorScreen } from "./DoctorScreen";
import { Reply } from "./Reply";
import { Said, SampleTag } from "./Said";

type Act = Live<DoctorView>["act"];

const ABOUT: Record<Part, string> = {
  medicine: "how she will take the medicine",
  help: "when she would get help",
  visit: "when you will talk again",
};

/**
 * Mika explains one part at a time. A clear answer goes by with a tick. Anything else stops here at once,
 * with the doctor's words beside Mika's, while they are still talking about it.
 */
export function DoctorExplain({ view, act }: { view: DoctorView; act: Act }) {
  const name = useName();
  const { openQuestion: question, asking, review, visitWhen } = view;
  const labelled = !view.sampleMode;
  const about = review.find((item) => item.part === asking);
  const item = view.answered ? about : undefined;
  const settled = review.filter((one) => one.part !== asking);
  // The mix-up that was just cleared stays on the page until Mika's next answer.
  const last = settled.at(-1);
  const cleared = !about && last?.before && last.check.result === "clear" ? last : undefined;
  const known = settled.filter((one) => one.check.result === "clear" && one !== cleared);
  const cardLabelled = (item ?? cleared)?.check.sample;

  const knows: Record<Part, string> = {
    medicine: "Knows how to take the medicine",
    help: "Knows when to get help",
    visit: visitWhen ? `Knows the next visit, ${visitWhen}` : "Knows the next visit",
  };

  const title = question
    ? `${name} has a question.`
    : item
      ? item.check.result === "checking"
        ? `Checking what ${name} said.`
        : (item.check.title ?? `Please compare ${name}’s words with yours.`)
      : about
        ? `Doc Buddy is asking ${name} once more.`
        : cleared
          ? "Now it’s clear."
          : `${name} is explaining the plan.`;

  return (
    <DoctorScreen step={1} sampleMode={view.sampleMode} title={title}>
      {question ? (
        <Reply key={question.id} question={question} act={act} />
      ) : item ? (
        <Compare key={`${item.part}-${item.answer}-${item.check.result}`} item={item} labelled={labelled} act={act} />
      ) : (
        <>
          {cleared && (
            <div className="mb-8 grid gap-4 md:grid-cols-2">
              <Said title={`${name} said before`} text={`“${cleared.before}”`} />
              <Said title={`${name} says now`} text={`“${cleared.answer}”`}>
                <Tick />
                {cleared.check.sample && labelled && <SampleTag />}
              </Said>
            </div>
          )}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
            <Face feeling={cleared ? "happy" : "listen"} className="size-24" />
            <p className="flex-[1_1_300px] text-[19px]">
              Doc Buddy is asking her {asking && ABOUT[asking]}. Her answer shows here.
            </p>
          </div>
        </>
      )}

      {!question && known.length > 0 && (
        <ul className="mt-12 flex flex-wrap gap-x-10 gap-y-3">
          {known.map((one) => (
            <li key={one.part} className="flex items-center gap-3">
              <Tick />
              {knows[one.part]}
              {one.check.sample && labelled && !cardLabelled && <SampleTag />}
            </li>
          ))}
        </ul>
      )}
    </DoctorScreen>
  );
}

/** The doctor's words beside Mika's, and a line to clear it up. */
function Compare({ item, labelled, act }: { item: ReviewPart; labelled: boolean; act: Act }) {
  const name = useName();
  const { suggestion, result, sample } = item.check;
  const [line, setLine] = useState(suggestion ?? "");
  const words = line.trim();

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <Said title="You said" text={item.said ? `“${item.said}”` : "Doc Buddy could not find your exact words for this part."} />
        <Said title={`${name} said back`} text={`“${item.answer}”`}>
          {result === "unchecked" && <span className="rounded-full bg-page px-3 py-0.5 text-[14px] font-semibold">Not checked yet</span>}
          {sample && labelled && <SampleTag />}
        </Said>
      </div>
      {/* A good answer to "when would you get help?" can hold the same words as a danger sign. */}
      {item.danger && <DangerNote expected={item.part === "help" && dangerIn(item.answer) === "self"} />}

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
                <label htmlFor="again">Explain it again in your own words:</label>
                <textarea id="again" rows={2} maxLength={MAX_TEXT} value={line} onChange={(event) => setLine(event.target.value)} className="field mt-2 bg-white" />
              </>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button type="submit" className="btn-main" disabled={!words}>
              Ask {name} again
            </button>
            <button type="button" className="btn-text" onClick={() => act("moveOn", { part: item.part })}>
              Move on
            </button>
          </div>
        </form>
      )}
    </>
  );
}
