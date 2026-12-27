"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { VoiceButton } from "./VoiceButton";

type Props = {
  id: string;
  label: string;
  /** Above her own words, before she sends them. */
  checkTitle: string;
  sendLabel: string;
  /** One tap puts these words in the box. She can still change them. */
  sample: { text: string; label: string } | null;
  /** She can speak too. Needs the AI, so it is off in sample mode. */
  voice: boolean;
  /** True when the server has it. */
  send: (text: string) => Promise<boolean>;
  close?: () => void;
};

/** She writes, sees her own words, and only then sends or changes them. */
export function WriteBox({ id, label, checkTitle, sendLabel, sample, voice, send, close }: Props) {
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
        <label htmlFor={id} className="font-title text-[19px] leading-[1.3] font-bold">
          {label}
        </label>
        <textarea
          id={id}
          rows={3}
          maxLength={MAX_TEXT}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Isulat mo rito…"
          className="field mt-3"
        />
        {voice && <VoiceButton heard={(said) => setText((before) => `${before.trim()} ${said}`.trim().slice(0, MAX_TEXT))} />}
        {!words && sample && (
          <button type="button" className="btn-soft mt-2" onClick={() => setText(sample.text)}>
            {sample.label}
          </button>
        )}
        <button type="submit" className="btn-main mt-4" disabled={!words}>
          Tingnan muna
        </button>
        {close && (
          <button type="button" className="btn-text mt-1" onClick={close}>
            Huwag na lang
          </button>
        )}
      </form>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <h2 className="text-[19px] leading-[1.3]">{checkTitle}</h2>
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
          if (await send(words)) close?.();
          else setStep("retry");
        }}
      >
        {sendLabel}
      </button>
      <div className="mt-1 flex justify-center gap-4">
        <button type="button" className="btn-text" onClick={() => setStep("write")}>
          Baguhin
        </button>
        {close && (
          <button type="button" className="btn-text" onClick={close}>
            Huwag na lang
          </button>
        )}
      </div>
    </div>
  );
}
