"use client";

import { type CallView, type DoctorView, PARTS } from "@/lib/types";
import { Face } from "../Face";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { DoctorScreen } from "./DoctorScreen";
import { PART_NAMES } from "./labels";
import { Reply } from "./Reply";
import { AnsweredQuestions, SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

/** Beside the doctor's own video call. Doc Buddy stays quiet here, so there is no video and there are no captions. */
export function DoctorCall({ view, call, act }: { view: DoctorView; call: CallView; act: Act }) {
  const question = view.openQuestion;

  return (
    <DoctorScreen
      sampleMode={view.sampleMode}
      title={question ? (question.unsure ? "Mika isn’t sure about one part." : "Mika has a question.") : call.paused ? "Mika has paused Doc Buddy." : "Doc Buddy is taking notes."}
    >
      {question ? (
        <Reply key={question.id} question={question} act={act} />
      ) : (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-5">
          <Face feeling="listen" className="size-24" />
          <p className="flex-[1_1_300px] text-[19px]">
            {call.paused
              ? "She waits until Mika is ready. You can keep talking on your video call."
              : "Keep talking with Mika on your video call. Before it ends, Doc Buddy asks her to explain the plan back."}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button type="button" className="btn-main" disabled={!view.canWrapUp} onClick={() => act("wrapUp")}>
              Ask Mika now
            </button>
            {!call.paused && !call.done && (
              <button type="button" className="btn-text" onClick={() => act("skip")}>
                Skip to the end
              </button>
            )}
          </div>
        </div>
      )}

      <ul className="mt-12 flex flex-wrap gap-x-10 gap-y-3" aria-label="What you have covered">
        {PARTS.map((part) => {
          const done = call.heard.includes(part);
          return (
            <li key={part} className={`flex items-center gap-3 ${done ? "" : "text-quiet"}`}>
              <Tick done={done} />
              {PART_NAMES[part]}
              <span className="sr-only">{done ? ": said" : ": not said yet"}</span>
            </li>
          );
        })}
      </ul>

      <AnsweredQuestions answered={view.answered} />
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}
