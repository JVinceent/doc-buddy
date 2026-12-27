"use client";

import { useState } from "react";
import type { CallView, PatientView } from "@/lib/types";
import { Tile } from "../CallTiles";
import { QuietHelp } from "../help/HelpProvider";
import { Mascot } from "../mascot/Mascot";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, SAVED_LINE } from "./AskDoc";
import { PatientScreen } from "./PatientScreen";

type Props = { view: PatientView; call: CallView; act: Live<PatientView>["act"] };

export function Call({ view, call, act }: Props) {
  const [asking, setAsking] = useState(false);
  const stopped = call.paused || view.openQuestion !== null;
  const speaker = stopped || call.done ? null : call.caption?.who;

  return (
    <PatientScreen
      sampleMode={view.sampleMode}
      start={
        <h1 className="ml-1 flex items-center gap-2.5 text-[20px] leading-tight">
          <span aria-hidden="true" className={`size-2.5 rounded-full ${call.paused ? "bg-rest" : "bg-done"}`} />
          <span aria-live="polite">{call.paused ? "Naka-pause ako" : "Nakikinig ako"}</span>
        </h1>
      }
      scene={
        <div className="relative mx-auto mt-3 flex min-h-[190px] w-full max-w-[480px] flex-1 flex-col px-4">
          <Tile who="doctor" name="Dra. Cruz" speaking={speaker === "doctor"} className="relative mb-10 min-h-[150px] flex-1 rounded-[24px]" />
          <Tile who="mia" name="Mia" speaking={speaker === "mia"} className="absolute top-2.5 right-6 h-[84px] w-[104px] rounded-[18px]" />
          <p className="absolute top-2.5 left-6 rounded-full bg-white px-3 py-1 text-[14px] leading-tight font-semibold">Simulated call</p>
          <Mascot feeling="listen" viewBox="330 150 1388 1004" className="pointer-events-none absolute right-3 bottom-0 h-[112px] w-[155px]" />
        </div>
      }
    >
      {asking && !view.openQuestion ? (
        <AskDoc sample={view.sampleQuestion} voice={!view.sampleMode} send={(text) => act("ask", { text })} close={() => setAsking(false)} />
      ) : (
        <>
          <div aria-live="polite" className="mb-5 min-h-[92px]">
            {view.openQuestion ? (
              <AskedCard text={view.openQuestion} />
            ) : call.paused ? (
              <p className="caption">Hindi ako nakikinig ngayon. Sabihin mo lang kung ready ka na.</p>
            ) : view.savedQuestion ? (
              <p className="caption">{SAVED_LINE}</p>
            ) : (
              call.caption && (
                <>
                  <p className="text-[16px] font-semibold text-quiet">{call.caption.who === "doctor" ? "Dra. Cruz" : "Ikaw"}</p>
                  <p className="caption max-h-[190px] overflow-y-auto">{call.caption.text}</p>
                </>
              )
            )}
          </div>

          <div className="mt-auto flex flex-col gap-1.5">
            {view.offerHelp && <QuietHelp about={view.offerHelp} />}
            {!view.openQuestion && (
              <button type="button" className="btn-main" onClick={() => setAsking(true)}>
                Ask Doc for me
              </button>
            )}
            <div className="flex flex-wrap justify-center gap-x-4">
              <button type="button" className="btn-text" onClick={() => act(call.paused ? "resume" : "pause")}>
                {call.paused ? "Makinig ka na ulit" : "I-pause"}
              </button>
              {!stopped && !call.done && (
                <button type="button" className="btn-text" onClick={() => act("skip")}>
                  Skip to the end
                </button>
              )}
            </div>
          </div>
        </>
      )}
    </PatientScreen>
  );
}
