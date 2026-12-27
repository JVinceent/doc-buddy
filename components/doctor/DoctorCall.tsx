"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import type { CallView, DoctorView } from "@/lib/types";
import { Tile } from "../CallTiles";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { DoctorScreen } from "./DoctorScreen";
import { SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

export function DoctorCall({ view, call, act }: { view: DoctorView; call: CallView; act: Act }) {
  const question = view.openQuestion;
  const stopped = call.paused || question !== null;
  const speaker = stopped || call.done ? null : call.caption?.who;

  return (
    <DoctorScreen title={question ? "Mia has a question." : call.paused ? "Mia has paused Doc Buddy." : "On the call with Mia"}>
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

      {view.answered.length > 0 && (
        <section className="card mt-4">
          <h2 className="text-[21px]">Questions you answered</h2>
          <ul className="mt-3 flex flex-col gap-4 text-[18px]">
            {view.answered.map((item, i) => (
              <li key={i} className="wrap-anywhere">
                <p className="text-quiet">Mia: “{item.text}”</p>
                <p>You: {item.answer}</p>
                {item.danger && <DangerNote />}
              </li>
            ))}
          </ul>
        </section>
      )}
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}

/** Mia's exact words, and the doctor's answer. */
export function Reply({ question, act }: { question: NonNullable<DoctorView["openQuestion"]>; act: Act }) {
  const [text, setText] = useState("");
  const answer = text.trim();
  return (
    <section className="card mt-4" aria-live="polite">
      <p className="text-[18px]">Doc, may tanong si Mia:</p>
      <p className="mt-1 max-h-[260px] overflow-y-auto font-title text-[23px] leading-[1.38] font-bold wrap-anywhere">“{question.text}”</p>
      {question.danger && <DangerNote />}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (answer) void act("reply", { id: question.id, text: answer });
        }}
      >
        <label htmlFor="answer" className="mt-5 block font-semibold">
          Your answer
        </label>
        <textarea
          id="answer"
          rows={2}
          maxLength={MAX_TEXT}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Mia will see your exact words."
          className="field mt-2"
        />
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="submit" className="btn-main" disabled={!answer}>
            Send to Mia
          </button>
          <button type="button" className="btn-text" onClick={() => act("later", { id: question.id })}>
            Save for later
          </button>
        </div>
      </form>
      {question.sampleAnswer && (
        <button type="button" className="btn-soft mt-3 text-left" onClick={() => act("reply", { id: question.id, text: question.sampleAnswer })}>
          Send the sample answer: “{question.sampleAnswer}”
        </button>
      )}
    </section>
  );
}
