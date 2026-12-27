"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import type { DoctorView } from "@/lib/types";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";

type Act = Live<DoctorView>["act"];

/** Mika's exact words, and the doctor's answer. */
export function Reply({ question, act }: { question: NonNullable<DoctorView["openQuestion"]>; act: Act }) {
  const [text, setText] = useState("");
  const answer = text.trim();
  return (
    <section className="card mt-4" aria-live="polite">
      <p className="text-[18px]">Doc, Mika has a question:</p>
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
          placeholder="Mika will see your exact words."
          className="field mt-2"
        />
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <button type="submit" className="btn-main" disabled={!answer}>
            Send to Mika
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
