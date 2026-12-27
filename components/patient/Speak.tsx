"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { Icon } from "../icons";
import { useVoice } from "./useVoice";

type Props = {
  heard: (words: string) => void;
  /** The microphone would not open, so she types instead. */
  blocked: (note: string) => void;
  /** Below the microphone. */
  children: React.ReactNode;
};

/** The large microphone. Her words come back for her to check before they are sent. */
export function Speak({ heard, blocked, children }: Props) {
  const { key } = useParams<{ key: string }>();
  const voice = useVoice(key, heard);
  const on = voice.step === "recording";

  useEffect(() => {
    if (voice.blocked && voice.note) blocked(voice.note);
  });

  return (
    <div className="flex flex-1 flex-col items-center pt-[21px] short:pt-0 text-center">
      <button
        type="button"
        disabled={voice.step === "writing"}
        onClick={on ? voice.stop : voice.start}
        aria-label={on ? "I’m done" : "Speak"}
        className="flex size-[104px] flex-none cursor-pointer touch-manipulation items-center justify-center rounded-full bg-press text-white disabled:bg-rest disabled:text-quiet"
      >
        {on ? <span className="animate-pulse font-title text-[32px] font-bold">{voice.left}</span> : <Icon name="mic" size={44} />}
      </button>
      <p role="status" className="mt-[22px] short:mt-3 text-[18px]">
        {on ? "Tap again when you’re done" : voice.step === "writing" ? "Writing it down…" : (voice.note ?? "Say it in your own words")}
      </p>
      <p className="text-[14px] leading-snug text-quiet">An AI writes it down. Your voice is not saved.</p>
      <div className="mt-auto flex flex-wrap justify-center gap-x-2 pt-1">{children}</div>
    </div>
  );
}
