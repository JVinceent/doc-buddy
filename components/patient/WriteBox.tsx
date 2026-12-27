"use client";

import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { VoiceButton } from "./VoiceButton";

export type Writing = { step: "write" | "check"; text: string };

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
  /** Her words so far. The screen keeps them, so they stay when she looks at something else. */
  writing: Writing;
  change: (writing: Writing) => void;
  /** True when the server has it. */
  send: (text: string) => Promise<boolean>;
  close?: () => void;
};

/** She writes, sees her own words, and only then sends or changes them. */
export function WriteBox({ id, label, checkTitle, sendLabel, sample, voice, writing, change, send, close }: Props) {
  const [sending, setSending] = useState<"no" | "yes" | "retry">("no");
  const { step, text } = writing;
  const words = text.trim();
  const setText = (next: string) => change({ step: "write", text: next });

  if (step === "write") {
    return (
      <form
        className="flex flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          if (words) change({ step: "check", text });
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
        {voice && <VoiceButton heard={(said) => setText(`${words} ${said}`.trim().slice(0, MAX_TEXT))} />}
        {!words && sample && (
          <button type="button" className="btn-soft mt-2" onClick={() => setText(sample.text)}>
            {sample.label}
          </button>
        )}
        <div className="mt-auto flex flex-col gap-1.5 pt-4">
          <button type="submit" className="btn-main" disabled={!words}>
            Tingnan muna
          </button>
          {close && (
            <button type="button" className="btn-text" onClick={close}>
              Huwag na lang
            </button>
          )}
        </div>
      </form>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <h2 className="text-[19px] leading-[1.3]">{checkTitle}</h2>
      <p className="bubble mt-3">{words}</p>
      {sending === "retry" && (
        <p role="status" className="mt-3">
          Hindi ko pa naipadala. Pakisubukan ulit.
        </p>
      )}
      <div className="mt-auto flex flex-col gap-1.5 pt-4">
        <button
          type="button"
          className="btn-main"
          disabled={sending === "yes"}
          onClick={async () => {
            setSending("yes");
            if (await send(words)) close?.();
            else setSending("retry");
          }}
        >
          {sendLabel}
        </button>
        <div className="flex justify-center gap-4">
          <button type="button" className="btn-text" onClick={() => change({ step: "write", text })}>
            Baguhin
          </button>
          {close && (
            <button type="button" className="btn-text" onClick={close}>
              Huwag na lang
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
