"use client";

import { useEffect, useState } from "react";
import type { PatientView } from "@/lib/types";
import { QuietHelp } from "../help/HelpProvider";
import { Mascot } from "../mascot/Mascot";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, SAVED_LINE } from "./AskDoc";
import { PatientScreen } from "./PatientScreen";
import { WriteBox } from "./WriteBox";

type Props = { view: PatientView; asking: NonNullable<PatientView["asking"]>; act: Live<PatientView>["act"] };

/** Doc Buddy asks one thing at a time, and thanks her each time. She never sees how it went. */
export function Explain({ view, asking, act }: Props) {
  const [toDoc, setToDoc] = useState(false);
  const thanks = asking.number > 1;
  const busy = toDoc || view.openQuestion !== null;

  return (
    <PatientScreen
      sampleMode={view.sampleMode}
      title={
        asking.total > 1 ? (
          <span role="img" aria-label={`${asking.number} sa ${asking.total}`} className="flex w-[150px] gap-1.5">
            {Array.from({ length: asking.total }, (_, i) => (
              <i key={i} className={`h-2 flex-1 rounded ${i < asking.number ? "bg-press" : "bg-white"}`} />
            ))}
          </span>
        ) : (
          "Doc Buddy"
        )
      }
      scene={
        <div className="mx-auto mt-3 flex w-full max-w-[480px] flex-1 flex-col px-6">
          <div aria-live="polite" className="relative z-10 rounded-[28px] bg-white px-5 py-4">
            <span aria-hidden="true" className="absolute -bottom-2 left-1/2 -ml-3 size-6 rotate-45 rounded-[5px] bg-white" />
            {thanks && <p className="relative mb-1 text-quiet">Salamat, nasulat ko na.</p>}
            <h2 className="relative text-[20px] leading-[1.3]">{asking.words}</h2>
          </div>
          <div className="relative min-h-[140px] flex-1">
            <ThankingMascot key={asking.id} thanks={thanks} />
          </div>
        </div>
      }
    >
      {view.doctorSays.length > 0 && !busy && (
        <div aria-live="polite" className="mb-4 max-h-[220px] overflow-y-auto">
          <p className="text-[16px] font-semibold text-quiet">Dra. Cruz</p>
          {view.doctorSays.map((line, i) => (
            <p key={i} className="caption">
              {line}
            </p>
          ))}
        </div>
      )}
      {view.savedQuestion && !busy && <p className="mb-4 text-[18px]">{SAVED_LINE}</p>}

      {view.openQuestion && <AskedCard text={view.openQuestion} />}
      {toDoc && !view.openQuestion && (
        <AskDoc sample={view.sampleQuestion} voice={!view.sampleMode} send={(text) => act("ask", { text })} close={() => setToDoc(false)} />
      )}

      {/* Stays in place while she asks something, so what she was writing is still there. */}
      <div key={asking.id} className={busy ? "hidden" : "flex flex-1 flex-col"}>
        <WriteBox
          id="answer"
          label={view.sampleMode ? "Isulat mo sa sarili mong salita" : "Sabihin o isulat mo sa sarili mong salita"}
          checkTitle="Tama ba ang sulat ko?"
          sendLabel="Oo, tama"
          sample={{ text: asking.sample, label: "Gamitin ang sample na sagot" }}
          voice={!view.sampleMode}
          send={(text) => act("answer", { id: asking.id, text })}
        />
        <button type="button" className="btn-text mt-1" onClick={() => setToDoc(true)}>
          Ask Doc for me
        </button>
      </div>
      {view.offerHelp && (
        <div className="mt-2">
          <QuietHelp about={view.offerHelp} />
        </div>
      )}
    </PatientScreen>
  );
}

/** Happy for a moment after an answer, then she listens again. */
function ThankingMascot({ thanks }: { thanks: boolean }) {
  const [happy, setHappy] = useState(thanks);
  useEffect(() => {
    const timer = setTimeout(() => setHappy(false), 2500);
    return () => clearTimeout(timer);
  }, []);
  return <Mascot feeling={happy ? "happy" : "listen"} viewBox="330 150 1388 1004" className="pointer-events-none absolute inset-0" />;
}
