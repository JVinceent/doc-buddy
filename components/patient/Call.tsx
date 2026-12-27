"use client";

import { useState } from "react";
import type { PatientView } from "@/lib/types";
import { HelpButton } from "../help/HelpProvider";
import { Steps } from "../Steps";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, DocSays, SAVED_LINE } from "./AskDoc";
import { PatientScreen } from "./PatientScreen";

/** Mika looks at her doctor, not at her phone, so there is almost nothing to read. The notes wait for the doctor's approval. */
export function Call({ view, act }: { view: PatientView; act: Live<PatientView>["act"] }) {
  const [asking, setAsking] = useState(false);
  const { paused } = view;

  return (
    <PatientScreen
      sampleMode={view.sampleMode}
      sheet={280}
      feeling={paused ? "welcome" : "listen"}
      viewBox="331 -160 1389 1367"
      start={
        <h1 aria-live="polite" className="ml-1 flex items-center gap-2.5 text-[20px] leading-tight">
          <span aria-hidden="true" className={`size-2.5 rounded-full ${paused ? "bg-quiet" : "animate-pulse bg-done"}`} />
          {paused ? "Paused" : "I’m listening"}
        </h1>
      }
      end={
        <div className="relative">
          <button type="button" className="btn-soft min-h-11 rounded-[22px] bg-white px-[18px] text-[15px]" onClick={() => act(paused ? "resume" : "pause")}>
            {paused ? "Resume" : "Pause"}
          </button>
          <div className="absolute top-14 right-0">
            <HelpButton />
          </div>
        </div>
      }
    >
      {asking && !view.openQuestion ? (
        <AskDoc sample={view.sampleQuestion} voice={!view.sampleMode} send={(text) => act("ask", { text })} close={() => setAsking(false)} />
      ) : (
        <>
          <Steps side="mia" now={0} />
          <div aria-live="polite" className="mt-6 mb-6">
            {view.openQuestion ? (
              <AskedCard text={view.openQuestion} />
            ) : paused ? (
              <p className="caption">I’m not listening right now. Tell me when you’re ready.</p>
            ) : view.savedQuestion ? (
              <p className="caption">{SAVED_LINE}</p>
            ) : view.doctorSays.length ? (
              <DocSays lines={view.doctorSays} />
            ) : (
              <p className="caption">Just talk with Doc. I’ll take the notes.</p>
            )}
          </div>
          {!view.openQuestion && (
            <button type="button" className="btn-soft mt-auto w-full" onClick={() => setAsking(true)}>
              Ask Doc a question
            </button>
          )}
        </>
      )}
    </PatientScreen>
  );
}
