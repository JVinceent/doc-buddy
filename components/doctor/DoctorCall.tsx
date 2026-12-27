"use client";

import type { CallView, DoctorView } from "@/lib/types";
import { Tile } from "../CallTiles";
import type { Live } from "../useLive";
import { DoctorScreen } from "./DoctorScreen";
import { Reply } from "./Reply";
import { AnsweredQuestions, SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

export function DoctorCall({ view, call, act }: { view: DoctorView; call: CallView; act: Act }) {
  const question = view.openQuestion;
  const stopped = call.paused || question !== null;
  const speaker = stopped || call.done ? null : call.caption?.who;

  return (
    <DoctorScreen
      sampleMode={view.sampleMode}
      title={question ? "Mia has a question." : call.paused ? "Mia has paused Doc Buddy." : "On the call with Mia"}
    >
      <div className="relative grid grid-cols-2 gap-4">
        <Tile who="mia" name="Mia" speaking={speaker === "mia"} className="relative h-[200px] rounded-[24px]" />
        <Tile who="doctor" name="You" speaking={speaker === "doctor"} className="relative h-[200px] rounded-[24px]" />
        <p className="absolute top-2.5 left-2.5 rounded-full bg-white px-3 py-1 text-[14px] leading-tight font-semibold">Simulated call</p>
      </div>

      {question ? (
        <Reply key={question.id} question={question} act={act} />
      ) : (
        <section className="card mt-4">
          <div aria-live="polite" className="min-h-[96px]">
            {call.paused ? (
              <p className="caption">The captions wait until Mia is ready.</p>
            ) : (
              call.caption && (
                <>
                  <p className="text-[16px] font-semibold text-quiet">{call.caption.who === "doctor" ? "You" : "Mia"}</p>
                  <p className="caption">{call.caption.text}</p>
                </>
              )
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" className="btn-main" disabled={!view.canWrapUp} onClick={() => act("wrapUp")}>
              Wrap up with Mia
            </button>
            {!stopped && !call.done && (
              <button type="button" className="btn-text" onClick={() => act("skip")}>
                Skip to the end
              </button>
            )}
            {!view.canWrapUp && !stopped && <p className="text-[16px] text-quiet">You can wrap up once the whole plan has been said.</p>}
          </div>
        </section>
      )}

      <AnsweredQuestions answered={view.answered} />
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}
