"use client";

import { useState } from "react";
import { type CallView, PARTS, type Part, type PatientView } from "@/lib/types";
import { HelpButton, QuietHelp } from "../help/HelpProvider";
import { Tick } from "../icons";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, SAVED_LINE } from "./AskDoc";
import { PatientScreen } from "./PatientScreen";

type Props = { view: PatientView; call: CallView; act: Live<PatientView>["act"] };

const PART_NAMES: Record<Part, string> = { medicine: "Gamot", help: "Kailan hihingi ng tulong", visit: "Susunod na balik" };

export function Call({ view, call, act }: Props) {
  const [asking, setAsking] = useState(false);
  const stopped = call.paused || view.openQuestion !== null;
  const writing = asking && !view.openQuestion;

  return (
    <PatientScreen
      sampleMode={view.sampleMode}
      sheet={460}
      feeling={call.paused ? "welcome" : "listen"}
      viewBox="331 -160 1389 1367"
      start={
        <h1 aria-live="polite" className="ml-1 flex items-center gap-2.5 text-[20px] leading-tight">
          <span aria-hidden="true" className={`size-2.5 rounded-full ${call.paused ? "bg-quiet" : "animate-pulse bg-done"}`} />
          {call.paused ? "Naka-pause" : "Nakikinig ako"}
        </h1>
      }
      end={
        <div className="relative">
          <button type="button" className="btn-soft min-h-11 rounded-[22px] bg-white px-[18px] text-[15px]" onClick={() => act(call.paused ? "resume" : "pause")}>
            {call.paused ? "Ituloy" : "I-pause"}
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
          <div aria-live="polite" className="min-h-[61px]">
            {view.openQuestion ? (
              <AskedCard text={view.openQuestion} />
            ) : call.paused ? (
              <p className="caption">Hindi ako nakikinig ngayon. Sabihin mo lang kung ready ka na.</p>
            ) : view.savedQuestion ? (
              <p className="caption">{SAVED_LINE}</p>
            ) : (
              call.caption && (
                <p className="caption max-h-[220px] overflow-y-auto">
                  {call.caption.who === "mia" && <span className="font-normal text-quiet">Ikaw: </span>}“{call.caption.text}”
                </p>
              )
            )}
          </div>
          <Heard parts={call.heard} />

          <div className="mt-auto flex flex-col gap-1.5 pt-5 short:pt-2">
            {view.offerHelp && <QuietHelp about={view.offerHelp} />}
            {!stopped && !call.done && (
              <button type="button" className="btn-text" onClick={() => act("skip")}>
                Skip to the end
              </button>
            )}
            {!view.openQuestion && (
              <button type="button" className="btn-main" onClick={() => setAsking(true)}>
                Ask Doc for me
              </button>
            )}
          </div>
        </>
      )}
    </PatientScreen>
  );
}

/** A tick for each part of the plan, as Doc says it. */
export function Heard({ parts }: { parts: readonly Part[] }) {
  return (
    <ul className="mt-8 flex flex-col gap-[18px] text-[18px] short:mt-4 short:gap-2">
      {PARTS.map((part) => {
        const done = parts.includes(part);
        return (
          <li key={part} className={`flex items-center gap-3.5 ${done ? "" : "text-quiet"}`}>
            <Tick done={done} />
            {PART_NAMES[part]}
            <span className="sr-only">{done ? ": nasabi na" : ": hindi pa nasabi"}</span>
          </li>
        );
      })}
    </ul>
  );
}
