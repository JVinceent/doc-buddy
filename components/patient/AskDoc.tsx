"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { SAMPLE_QUESTION } from "@/lib/sample-consult";

type Props = {
  /** True when the question reached the doctor's side. */
  send: (text: string) => Promise<boolean>;
  close: () => void;
};

/** She writes, sees her own words, and only then sends, changes or cancels them. */
export function AskDoc({ send, close }: Props) {
  const [text, setText] = useState("");
  const [step, setStep] = useState<"write" | "check" | "sending" | "retry">("write");
  const words = text.trim();

  if (step === "write") {
    return (
      <form
        className="flex flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (words) setStep("check");
        }}
      >
        <label htmlFor="question" className="font-title text-[21px] leading-[1.3] font-bold">
          Ano ang gusto mong itanong?
        </label>
        <textarea
          id="question"
          autoFocus
          rows={3}
          maxLength={MAX_TEXT}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Isulat mo rito…"
          className="field mt-3"
        />
        {!words && (
          <button type="button" className="btn-soft mt-2" onClick={() => setText(SAMPLE_QUESTION)}>
            {SAMPLE_QUESTION}
          </button>
        )}
        <button type="submit" className="btn-main mt-4" disabled={!words}>
          Tingnan muna
        </button>
        <button type="button" className="btn-text mt-1" onClick={close}>
          Huwag na lang
        </button>
      </form>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <h2 className="text-[21px] leading-[1.3]">Ito ang itatanong ko kay Doc:</h2>
      <p className="bubble mt-3">{words}</p>
      {step === "retry" && (
        <p role="status" className="mt-3">
          Hindi ko pa naipadala. Pakisubukan ulit.
        </p>
      )}
      <button
        type="button"
        className="btn-main mt-4"
        disabled={step === "sending"}
        onClick={async () => {
          setStep("sending");
          if (await send(words)) close();
          else setStep("retry");
        }}
      >
        Itanong mo kay Doc
      </button>
      <div className="mt-1 flex justify-center gap-4">
        <button type="button" className="btn-text" onClick={() => setStep("write")}>
          Baguhin
        </button>
        <button type="button" className="btn-text" onClick={close}>
          Huwag na lang
        </button>
      </div>
    </div>
  );
}

/** What both sides see while the question is with Dra. Cruz. */
export function AskedCard({ text }: { text: string }) {
  return (
    <div role="status">
      <p className="text-[18px]">Doc, may tanong si Mia:</p>
      <p className="mt-1 max-h-[220px] overflow-y-auto text-[21px] leading-[1.45] font-semibold wrap-anywhere">“{text}”</p>
      <p className="mt-3 text-quiet">Hinihintay natin ang sagot ni Doc.</p>
    </div>
  );
}
