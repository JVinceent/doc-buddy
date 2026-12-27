"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import type { DoctorView } from "@/lib/types";
import { Face } from "../Face";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { Said } from "./Said";

type Act = Live<DoctorView>["act"];

/** Mika's exact words beside the doctor's answer, laid out like the review. What she types replaces the suggested line. */
export function Reply({ question, act }: { question: NonNullable<DoctorView["openQuestion"]>; act: Act }) {
  const [text, setText] = useState("");
  const typed = text.trim();
  const answer = typed || question.sampleAnswer;

  return (
    <form
      aria-label="Mika’s question"
      onSubmit={(event) => {
        event.preventDefault();
        if (answer) void act("reply", { id: question.id, text: answer });
      }}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Said title={question.unsure ? "Mika isn’t sure about this" : "Mika asked"} text={question.unsure ?? `“${question.text}”`} />
        <div className="flex flex-col rounded-[28px] bg-white px-8 pt-7 pb-8 max-sm:px-6">
          <label htmlFor="answer" className="min-h-6 text-[16px] font-semibold text-quiet">
            {question.unsure ? "Say it another way" : "Your answer"}
          </label>
          <textarea
            id="answer"
            rows={2}
            maxLength={MAX_TEXT}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Type it here"
            className="mt-3 w-full flex-1 resize-none rounded-[8px] font-title text-[23px] leading-[1.38] font-bold placeholder:text-quiet"
          />
        </div>
      </div>
      {question.danger && <DangerNote />}
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5">
        <Face feeling="listen" className="size-24" />
        <p className="flex-[1_1_300px] text-[19px] wrap-anywhere">
          {!typed && question.sampleAnswer ? (
            <>
              You could say: <strong>“{question.sampleAnswer}”</strong>
            </>
          ) : (
            "Mika will see your exact words."
          )}
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <button type="submit" className="btn-main" disabled={!answer}>
            Send to Mika
          </button>
          <button type="button" className="btn-text" onClick={() => act("later", { id: question.id })}>
            Save for later
          </button>
        </div>
      </div>
    </form>
  );
}
