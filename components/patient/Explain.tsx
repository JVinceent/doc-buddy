"use client";

import { useEffect, useState } from "react";
import type { PatientView } from "@/lib/types";
import { HelpButton } from "../help/HelpProvider";
import { Mascot } from "../mascot/Mascot";
import { Steps } from "../Steps";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, DocSays, SAVED_LINE } from "./AskDoc";
import { Back } from "./Back";
import { Name, PatientScreen } from "./PatientScreen";
import { Speak } from "./Speak";
import { useCanRecord } from "./useVoice";
import { type Writing, WriteBox } from "./WriteBox";

type Props = { view: PatientView; asking: NonNullable<PatientView["asking"]>; act: Live<PatientView>["act"] };

/** Doc Buddy asks one thing at a time, and thanks her each time. She never sees how it went. */
export function Explain(props: Props) {
  // A new question starts fresh.
  return <OneQuestion key={props.asking.id} {...props} />;
}

function OneQuestion({ view, asking, act }: Props) {
  const [toAsk, setToAsk] = useState(false);
  const [writing, setWriting] = useState<Writing | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const canRecord = useCanRecord() && !view.sampleMode && note === null;
  // With no microphone or no AI to write her words down, typing opens straight away.
  const typed = writing ?? (canRecord ? null : { step: "write" as const, text: "" });

  const toDoc = toAsk && !view.openQuestion;
  const busy = toDoc || view.openQuestion !== null;
  const full = busy || typed !== null || view.doctorSays.length > 0;
  const askDoc = (
    <button type="button" className="btn-text" onClick={() => setToAsk(true)}>
      Ask Doc a question
    </button>
  );

  const checking = typed?.step === "check";
  const canGoBack = toDoc || checking || (writing !== null && canRecord);

  function back() {
    if (toDoc) setToAsk(false);
    else if (checking) setWriting({ step: "write", text: typed.text });
    else setWriting(null);
  }

  return (
    <PatientScreen
      sampleMode={view.sampleMode}
      sheet={320}
      start={canGoBack && !view.openQuestion ? <Back onClick={back} /> : <Name />}
      end={<HelpButton />}
      scene={
        <>
          <div aria-live="polite" className="relative z-10 mx-6 mt-auto rounded-[28px] bg-white px-6 py-[22px]">
            <span aria-hidden="true" className="absolute -bottom-[9px] left-1/2 -ml-3 size-6 rotate-45 rounded-[5px] bg-white" />
            {asking.opening && <p className="relative mb-1 text-[16px] leading-snug text-quiet">{asking.opening}</p>}
            <h1 className="relative text-[22px] leading-[1.24] tracking-[-0.01em]">{asking.words}</h1>
          </div>
          {/* She is smaller while the card below is full, so the buttons stay on the screen. */}
          <div className="relative -mt-0.5 flex-none" style={{ height: `clamp(110px, calc(100svh - ${full ? 700 : 610}px), ${full ? 184 : 274}px)` }}>
            <ThankingMascot thanks={!asking.first} />
          </div>
        </>
      }
    >
      {!busy && (
        <div className="mb-5 flex-none short:mb-3">
          <Steps side="mia" now={1} />
        </div>
      )}
      {view.doctorSays.length > 0 && !busy && (
        <div aria-live="polite" className="mb-3 flex-none">
          <DocSays lines={view.doctorSays} />
        </div>
      )}
      {view.savedQuestion && !busy && <p className="mb-4 text-[18px]">{SAVED_LINE}</p>}
      {view.openQuestion && <AskedCard text={view.openQuestion} />}
      {toDoc && <AskDoc sample={view.sampleQuestion} voice={!view.sampleMode} send={(text) => act("ask", { text })} close={() => setToAsk(false)} />}

      {!busy && typed === null && (
        <Speak heard={(text) => setWriting({ step: "check", text })} blocked={setNote}>
          <button type="button" className="btn-text" onClick={() => setWriting({ step: "write", text: "" })}>
            Type instead
          </button>
          {askDoc}
        </Speak>
      )}
      {!busy && typed && (
        <>
          {note && typed.step === "write" && <p className="mb-2">{note}</p>}
          <WriteBox
            id="answer"
            label="Write it in your own words"
            checkTitle="Did I write it right?"
            sendLabel="Yes, that’s right"
            sample={{ text: asking.sample, label: "Use the sample answer" }}
            voice={false}
            writing={typed}
            change={setWriting}
            send={(text) => act("answer", { id: asking.id, text })}
          />
          {typed.step === "write" && <div className="mt-1 flex justify-center">{askDoc}</div>}
        </>
      )}
    </PatientScreen>
  );
}

/** Happy for a moment after an answer. */
function ThankingMascot({ thanks }: { thanks: boolean }) {
  const [happy, setHappy] = useState(thanks);
  useEffect(() => {
    const timer = setTimeout(() => setHappy(false), 2500);
    return () => clearTimeout(timer);
  }, []);
  return <Mascot feeling={happy ? "happy" : "welcome"} viewBox="330 190 1388 975" className="pointer-events-none absolute inset-0" />;
}
