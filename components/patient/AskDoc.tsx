import { useState } from "react";
import { useName } from "../NameProvider";
import { type Writing, WriteBox } from "./WriteBox";

/** "Ask Doc a question": Doc Buddy passes on Mika's exact words. No AI rewrites them. */
export function AskDoc({ sample, voice, send, close }: { sample: string; voice: boolean; send: (text: string) => Promise<boolean>; close: () => void }) {
  const [writing, setWriting] = useState<Writing>({ step: "write", text: "" });
  return (
    <WriteBox
      id="question"
      label="What do you want to ask?"
      checkTitle="I’ll ask Doc this:"
      sendLabel="Ask Doc"
      sample={{ text: sample, label: sample }}
      voice={voice}
      writing={writing}
      change={setWriting}
      send={send}
      close={close}
    />
  );
}

/** What Mika sees while her question is with Dra. Cruz. */
export function AskedCard({ text }: { text: string }) {
  const name = useName();
  return (
    <div role="status">
      <p className="text-[18px]">Doc, {name} has a question:</p>
      <p className="caption mt-1 max-h-[220px] overflow-y-auto">“{text}”</p>
      <p className="mt-3 text-quiet">We’re waiting for Doc’s answer.</p>
    </div>
  );
}

/** Dra. Cruz's own words, sent to Mika. */
export function DocSays({ lines }: { lines: string[] }) {
  return (
    <div className="max-h-[190px] overflow-y-auto">
      <p className="text-[16px] font-semibold text-quiet">Dra. Cruz</p>
      {lines.map((line, i) => (
        <p key={i} className="caption text-[19px]!">
          “{line}”
        </p>
      ))}
    </div>
  );
}

export const SAVED_LINE = "Doc will answer your question another day. It’s saved.";
