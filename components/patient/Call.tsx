"use client";

import { useEffect, useRef, useState } from "react";
import type { CallNote, CallView, PatientView } from "@/lib/types";
import { HelpButton, QuietHelp } from "../help/HelpProvider";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, SAVED_LINE } from "./AskDoc";
import { PatientScreen } from "./PatientScreen";

type Props = { view: PatientView; call: CallView; act: Live<PatientView>["act"] };

export function Call({ view, call, act }: Props) {
  const [asking, setAsking] = useState(false);
  const stopped = call.paused || view.openQuestion !== null;
  const writing = asking && !view.openQuestion;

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
          <CallNotes notes={call.notes} />

          <div className="mt-auto flex flex-col gap-1.5 pt-5 short:pt-2">
            {view.offerHelp && <QuietHelp about={view.offerHelp} />}
            {!view.openQuestion && (
              <button type="button" className="btn-text" onClick={() => setAsking(true)}>
                Ask Doc for me
              </button>
            )}
            {!stopped && (
              <button type="button" className="btn-main" onClick={() => act("wrapUp")}>
                We’re wrapping up
              </button>
            )}
          </div>
        </>
      )}
    </PatientScreen>
  );
}

/** What Doc Buddy writes down, one line at a time as Doc says it. Nothing shows before the first one. */
function CallNotes({ notes }: { notes: readonly CallNote[] }) {
  const list = useRef<HTMLUListElement>(null);
  /** The ones already there when this opened do not move in again. */
  const [before] = useState(notes.length);
  const toNewest = () => {
    // Some browsers hand back a Promise from scrollTo, and an effect must not return one.
    list.current?.scrollTo({ top: list.current.scrollHeight });
  };
  useEffect(toNewest, [notes.length]);
  const arrive = (i: number) => (i >= before ? "arrive" : "");

  return (
    <section aria-label="Your notes so far">
      {notes.length > 0 && (
        <div className={`grid ${arrive(0)}`}>
          <div className="min-h-0 overflow-hidden">
            <div className="mt-4 border-t border-rest pt-4 pb-1 short:mt-2.5 short:pt-2.5">
              <h2 className="text-[20px] leading-[26px]">Your notes so far</h2>
              <p className="text-[15px] leading-[22px] text-quiet">Dra. Cruz will check these first.</p>
            </div>
          </div>
        </div>
      )}
      <ul ref={list} aria-live="polite" onAnimationEnd={toNewest} className="max-h-[max(124px,calc(100svh-560px))] overflow-y-auto">
        {notes.map(({ say, when }, i) => (
          <li key={i} className={`grid ${arrive(i)}`}>
            <div className="min-h-0 overflow-hidden">
              <div className="relative py-1.5 pl-[23px] wrap-anywhere">
                <span aria-hidden="true" className="absolute top-[15px] left-px size-2 rounded-full bg-press" />
                <p className="font-title text-[18px] leading-[25px] font-bold tracking-[-0.01em]">{say}</p>
                <p className="text-[16px] leading-[23px]">{when}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
