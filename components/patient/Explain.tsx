"use client";

import { useEffect, useState } from "react";
import { PARTS, type Part, type PatientView } from "@/lib/types";
import { HelpButton, QuietHelp } from "../help/HelpProvider";
import { Tick } from "../icons";
import { Mascot } from "../mascot/Mascot";
import type { Live } from "../useLive";
import { AskDoc, AskedCard, SAVED_LINE } from "./AskDoc";
import { Back } from "./Back";
import { PatientScreen } from "./PatientScreen";
import { Speak } from "./Speak";
import { useCanRecord } from "./useVoice";
import { type Writing, WriteBox } from "./WriteBox";

type Props = { view: PatientView; asking: NonNullable<PatientView["asking"]>; act: Live<PatientView>["act"] };

const PART_NAMES: Record<Part, string> = { medicine: "Medicine", help: "When to get help", visit: "Next visit" };

/** The parts of the plan Doc covered. Names only, because the notes themselves would answer the question for her. */
function Covered() {
  return (
    <ul className="mt-8 flex flex-col gap-[18px] text-[18px] short:mt-4 short:gap-2">
      {PARTS.map((part) => (
        <li key={part} className="flex items-center gap-3.5">
          <Tick />
          {PART_NAMES[part]}
        </li>
      ))}
    </ul>
  );
}

/** Doc Buddy asks one thing at a time, and thanks her each time. She never sees how it went. */
export function Explain(props: Props) {
  // A new question starts fresh.
  return <OneQuestion key={props.asking.id} {...props} />;
}

function OneQuestion({ view, asking, act }: Props) {
  /** Beside the question: "Ask Doc a question", or a look back at what the call covered. */
  const [aside, setAside] = useState<"ask" | "call" | null>(null);
  const [writing, setWriting] = useState<Writing | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const canRecord = useCanRecord() && !view.sampleMode && note === null;
  // With no microphone or no AI to write her words down, typing opens straight away.
  const typed = writing ?? (canRecord ? null : { step: "write" as const, text: "" });

  if (aside === "call" && !view.openQuestion) {
    return (
      <PatientScreen start={<Back onClick={() => setAside(null)} />} sheet={460} feeling="listen" viewBox="331 -160 1389 1367" sampleMode={view.sampleMode}>
        <p className="caption">This is what Doc covered in the call. Do you want to ask anything?</p>
        <Covered />
        <div className="mt-auto flex flex-col gap-1.5 pt-5">
          <button type="button" className="btn-text" onClick={() => setAside("ask")}>
            Ask Doc a question
          </button>
          <button type="button" className="btn-main" onClick={() => setAside(null)}>
            Back to the question
          </button>
        </div>
      </PatientScreen>
    );
  }

  const toDoc = aside === "ask" && !view.openQuestion;
  const busy = toDoc || view.openQuestion !== null;
  const full = busy || typed !== null || view.doctorSays.length > 0 || view.offerHelp !== null;
  const askDoc = (
    <button type="button" className="btn-text" onClick={() => setAside("ask")}>
      Ask Doc a question
    </button>
  );

  function back() {
    if (toDoc) setAside(null);
    else if (typed?.step === "check") setWriting({ step: "write", text: typed.text });
    else if (writing && canRecord) setWriting(null);
    else setAside("call");
  }

  return (
    <PatientScreen
      sampleMode={view.sampleMode}
      sheet={320}
      start={
        <div className="flex flex-1 items-center gap-4">
          <Back onClick={back} />
          {asking.total > 1 && (
            <span role="img" aria-label={`Question ${asking.number} of ${asking.total}`} className="flex flex-1 gap-1.5">
              {Array.from({ length: asking.total }, (_, i) => (
                <i key={i} className={`h-2 flex-1 rounded ${i < asking.number - 1 ? "bg-done" : "bg-white"}`} />
              ))}
            </span>
          )}
        </div>
      }
      end={<HelpButton />}
      scene={
        <>
          <div aria-live="polite" className="relative z-10 mx-6 mt-auto rounded-[28px] bg-white px-6 py-[22px]">
            <span aria-hidden="true" className="absolute -bottom-[9px] left-1/2 -ml-3 size-6 rotate-45 rounded-[5px] bg-white" />
            {asking.opening && <p className="relative mb-1 text-[16px] leading-snug text-quiet">{asking.opening}</p>}
            <h1 className="relative text-[22px] leading-[1.24] tracking-[-0.01em]">{asking.words}</h1>
          </div>
          {/* She is smaller while the card below is full, so the buttons stay on the screen. */}
          <div className="relative -mt-0.5 flex-none" style={{ height: `clamp(110px, calc(100svh - ${full ? 660 : 570}px), ${full ? 184 : 274}px)` }}>
            <ThankingMascot thanks={asking.number > 1} />
          </div>
        </>
      }
    >
      {view.doctorSays.length > 0 && !busy && (
        <div aria-live="polite" className="mb-3 max-h-[190px] flex-none overflow-y-auto">
          <p className="text-[16px] font-semibold text-quiet">Dra. Cruz</p>
          {view.doctorSays.map((line, i) => (
            <p key={i} className="caption text-[19px]!">
              “{line}”
            </p>
          ))}
        </div>
      )}
      {view.savedQuestion && !busy && <p className="mb-4 text-[18px]">{SAVED_LINE}</p>}
      {view.openQuestion && <AskedCard text={view.openQuestion} />}
      {toDoc && <AskDoc sample={view.sampleQuestion} voice={!view.sampleMode} send={(text) => act("ask", { text })} close={() => setAside(null)} />}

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
      {view.offerHelp && (
        <div className="mt-2">
          <QuietHelp about={view.offerHelp} />
        </div>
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
