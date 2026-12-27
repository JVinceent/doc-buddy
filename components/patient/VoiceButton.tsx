"use client";

import { useParams } from "next/navigation";
import { Icon } from "../icons";
import { useCanRecord, useVoice } from "./useVoice";

/** Speak instead of typing. Her words land in the box, where she can fix them before sending. */
export function VoiceButton({ heard }: { heard: (words: string) => void }) {
  const { key } = useParams<{ key: string }>();
  const { step, left, note, start, stop } = useVoice(key, heard);
  if (!useCanRecord()) return null;
  return (
    <div className="mt-2">
      {step === "recording" ? (
        <button type="button" className="btn-soft w-full gap-2 bg-press text-white" onClick={stop}>
          <Icon name="mic" /> Tapos na ako ({left})
        </button>
      ) : (
        <button type="button" className="btn-soft w-full gap-2" disabled={step === "writing"} onClick={start}>
          <Icon name="mic" /> {step === "writing" ? "Isinusulat ko na…" : "Magsalita"}
        </button>
      )}
      <p role="status" className="mt-1.5 text-center text-[14px] leading-snug text-quiet">
        {note ?? "Isang AI ang magsusulat. Hindi sine-save ang boses."}
      </p>
    </div>
  );
}
