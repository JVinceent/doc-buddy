"use client";

import { useEffect, useState } from "react";
import type { CallNote, CallView, PatientView } from "@/lib/types";
import { HelpButton, QuietHelp } from "../help/HelpProvider";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, SAVED_LINE } from "./AskDoc";
import { PatientScreen } from "./PatientScreen";

/** Time to read the last words before Doc Buddy steps in: a short "Yes, Doc", or an answer from the doctor. */
const AFTER_YES = 3500;
const AFTER_ANSWER = 8000;

type Props = { view: PatientView; call: CallView; act: Live<PatientView>["act"] };

export function Call({ view, call, act }: Props) {
  const [asking, setAsking] = useState(false);
  const stopped = call.paused || view.openQuestion !== null;
  const writing = asking && !view.openQuestion;
  const newest = call.notes.length - 1;

  // A shy "Yes, Doc" is where Doc Buddy steps in by herself, so Mika never has to say she is ready. It tries again if the connection drops.
  const stepIn = call.done && !stopped && !writing;
  const wait = view.savedQuestion || call.caption?.who === "doctor" ? AFTER_ANSWER : AFTER_YES;
  useEffect(() => {
    if (!stepIn) return;
    const timer = setInterval(() => void act("wrapUp"), wait);
    return () => clearInterval(timer);
  }, [stepIn, wait, act]);

  return (
    <PatientScreen
      sampleMode={view.sampleMode}
      sheet={320}
      feeling={call.paused ? "welcome" : "listen"}
      viewBox="331 -160 1389 1367"
      start={
        <h1 aria-live="polite" className="ml-1 flex items-center gap-2.5 text-[20px] leading-tight">
          <span aria-hidden="true" className={`size-2.5 rounded-full ${call.paused ? "bg-quiet" : "animate-pulse bg-done"}`} />
          {call.paused ? "Paused" : "I’m listening"}
        </h1>
      }
      end={
        <div className="relative">
          <button type="button" className="btn-soft min-h-11 rounded-[22px] bg-white px-[18px] text-[15px]" onClick={() => act(call.paused ? "resume" : "pause")}>
            {call.paused ? "Resume" : "Pause"}
          </button>
          <div className="absolute top-14 right-0">
            <HelpButton />
          </div>
        </div>
      }
    >
      {writing ? (
        <AskDoc sample={view.sampleQuestion} voice={!view.sampleMode} send={(text) => act("ask", { text })} close={() => setAsking(false)} />
      ) : (
        <>
          <div aria-live="polite" className="min-h-[54px]">
            {view.openQuestion ? (
              <AskedCard text={view.openQuestion} />
            ) : call.paused ? (
              <p className="caption text-[18px]!">I’m not listening right now. Just tell me when you’re ready.</p>
            ) : view.savedQuestion ? (
              <p className="caption text-[18px]!">{SAVED_LINE}</p>
            ) : (
              call.caption && (
                <p className="caption max-h-[160px] overflow-y-auto text-[18px]!">
                  {call.caption.who === "mia" && <span className="font-normal text-quiet">You: </span>}“{call.caption.text}”
                </p>
              )
            )}
          </div>
          {newest >= 0 && !view.openQuestion && <NewestNote note={call.notes[newest]} number={newest} />}

          <div className="mt-auto flex flex-col gap-1.5 pt-5 short:pt-2">
            {view.offerHelp && <QuietHelp about={view.offerHelp} />}
            {!view.openQuestion && (
              <>
                {newest >= 0 && (
                  <button type="button" className="btn-main" onClick={() => act("unsure", { note: newest })}>
                    I’m not sure about this
                  </button>
                )}
                <button type="button" className="btn-text" onClick={() => setAsking(true)}>
                  Ask Doc a question
                </button>
              </>
            )}
          </div>
        </>
      )}
    </PatientScreen>
  );
}

/**
 * Only the newest thing Doc Buddy wrote down, so Mika listens instead of reading. A list here would also give her the answers
 * before Doc Buddy asks. She gets all of it once the doctor approves it.
 */
function NewestNote({ note, number }: { note: CallNote; number: number }) {
  return (
    <section aria-label="Doc Buddy wrote this down" className="arrive -mx-3 grid">
      <div className="min-h-0 overflow-hidden px-3">
        <div className="mt-4 border-t border-rest pt-4 short:mt-2.5 short:pt-2.5">
          <p className="text-[15px] leading-[22px] text-quiet">I wrote this down</p>
          <div aria-live="polite">
            <div key={number} className="light-up -mx-3 mt-0.5 min-h-[94px] px-3 py-1.5 wrap-anywhere">
              <p className="font-title text-[23px] leading-[30px] font-bold tracking-[-0.01em]">{note.say}</p>
              <p className="mt-0.5 text-[18px] leading-[26px]">{note.when}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
