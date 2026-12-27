"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { type Danger, dangerIn } from "@/lib/safety";
import type { ChatReply } from "@/lib/types";
import { DemoLabel } from "../DemoLabel";
import { HelpButton, useHelp } from "../help/HelpProvider";
import { Icon } from "../icons";
import { type Feeling, Mascot } from "../mascot/Mascot";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";
import { VoiceButton } from "./VoiceButton";

type Talk = {
  you: string;
  says: string;
  feeling: Feeling;
  source?: { label: string; text: string };
  /** A saved sample stood in, because the AI could not answer. */
  sample?: boolean;
  /** Saved, so the next step is to share it. */
  saved?: boolean;
  /** The question she can save for the doctor. */
  canSave?: string;
};

const HELLO: Talk = { you: "", says: "Hi Mia. Ano ang gusto mong itanong tungkol sa plano mo?", feeling: "welcome" };
const HELPING = "Salamat at sinabi mo. Hindi ka mag-isa. Nasa Tulong ang mga puwede mong tawagan ngayon.";
const HELPING_BODY = "Salamat at sinabi mo. Huwag nang hintayin si Doc. Tumawag sa 911 o pumunta sa pinakamalapit na ER.";
const LATER = "Hindi ako makasagot ngayon. Pakisubukan ulit, o tingnan mo muna ang Plano.";

export function Chat({ patientKey, ideas, sampleMode }: { patientKey: string; ideas: string[]; sampleMode: boolean }) {
  const router = useRouter();
  const openHelp = useHelp();
  const [talk, setTalk] = useState<Talk>(HELLO);
  const [used, setUsed] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [gone, setGone] = useState(false);

  function help(you: string, about: Danger) {
    setTalk({ you, says: about === "body" ? HELPING_BODY : HELPING, feeling: "listen" });
    setText("");
    openHelp(about);
  }

  async function send(action: "ask" | "save", raw: string) {
    const words = raw.trim();
    if (!words || busy) return;
    // The same rules run on the server. Running them here too means Help now needs no connection.
    const about = dangerIn(words);
    if (about) return help(words, about);

    setBusy(true);
    try {
      const answer = await fetch(`/api/p/${patientKey}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, text: words }),
      });
      if (answer.status === 404) return setGone(true);
      if (answer.status === 403) return router.replace(`/p/${patientKey}`);
      if (!answer.ok) throw new Error();
      const reply = (await answer.json()) as ChatReply;
      if (reply.kind === "help") return help(words, reply.about);

      setTalk({
        you: action === "ask" ? words : "",
        says: reply.says,
        feeling: reply.kind === "saved" ? "happy" : reply.kind === "plan" ? "welcome" : "listen",
        source: reply.kind === "plan" ? reply.source : undefined,
        sample: reply.kind === "plan" && reply.sample,
        canSave: reply.kind === "not-covered" ? words : undefined,
        saved: reply.kind === "saved",
      });
      setUsed((before) => [...before, words]);
      setText("");
    } catch {
      setTalk({ you: words, says: LATER, feeling: "listen", canSave: action === "save" ? words : undefined });
      if (action === "ask") setText(words);
    } finally {
      setBusy(false);
    }
  }

  if (gone) return <PatientGone />;
  // One idea once she has asked something, so the box stays on a small screen.
  const next = ideas.filter((idea) => !used.includes(idea)).slice(0, talk.you || talk.saved ? 1 : 2);

  return (
    <div className="paint flex min-h-svh flex-col overflow-hidden">
      <main className="flex flex-1 flex-col">
        <header className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 pt-4 pr-4 pl-6">
          <div>
            <h1 className="text-[20px] leading-tight">Doc Buddy</h1>
            <p className="text-[14px] leading-snug">AI ako, hindi doktor.</p>
          </div>
          <HelpButton />
        </header>

        <div className="mx-auto mt-3 flex w-full max-w-[480px] flex-1 flex-col justify-end px-6">
          <div role="status" className="relative z-10 rounded-[28px] bg-white px-5 py-4">
            <span aria-hidden="true" className="absolute -bottom-2 left-1/2 -ml-3 size-6 rotate-45 rounded-[5px] bg-white" />
            <p className="relative text-[18px] leading-[1.42] font-semibold">{talk.says}</p>
            {talk.source && (
              <blockquote className="relative mt-3 max-h-[240px] overflow-y-auto rounded-[20px] bg-pale px-4 py-3 wrap-anywhere">
                <p className="text-[18px] leading-[1.42]">{talk.source.text}</p>
                <footer className="mt-1.5 text-[15px] leading-snug text-quiet">{talk.sample && "Sample result. "}Mula sa plano mo. {talk.source.label}</footer>
              </blockquote>
            )}
          </div>
          <div className="relative min-h-[130px] flex-1">
            <Mascot feeling={talk.feeling} viewBox="330 150 1388 1004" className="pointer-events-none absolute inset-0" />
          </div>
        </div>

        <section aria-label="Ikaw" className="relative rounded-t-[32px] bg-white">
          <div className="mx-auto flex w-full max-w-[480px] flex-col gap-2 px-6 pt-5 pb-1">
            {talk.you && <p className="bubble mb-1 max-h-[96px]! text-[16px]!">{talk.you}</p>}
            {talk.saved && (
              <Link href={`/p/${patientKey}/share`} className="btn-soft w-full">
                Tingnan at ibahagi kay Doc
              </Link>
            )}
            {talk.canSave ? (
              <>
                <button type="button" className="btn-main" disabled={busy} onClick={() => send("save", talk.canSave!)}>
                  Oo, i-save para kay Doc
                </button>
                <button type="button" className="btn-text" onClick={() => setTalk({ you: "", says: "Okay. Nandito lang ako.", feeling: "welcome" })}>
                  Huwag na muna
                </button>
              </>
            ) : (
              next.map((idea) => (
                <button key={idea} type="button" className="btn-soft w-full" disabled={busy} onClick={() => send("ask", idea)}>
                  {idea}
                </button>
              ))
            )}
            <form
              className="relative mt-1"
              onSubmit={(event) => {
                event.preventDefault();
                void send("ask", text);
              }}
            >
              <label htmlFor="message" className="sr-only">
                Tanong kay Doc Buddy
              </label>
              <textarea
                id="message"
                rows={1}
                autoComplete="off"
                maxLength={MAX_TEXT}
                value={text}
                onChange={(event) => setText(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                  event.preventDefault();
                  void send("ask", text);
                }}
                placeholder="O isulat mo rito…"
                className="field field-sizing-content block max-h-[120px] min-h-14 rounded-[28px]! pr-16!"
              />
              <button
                type="submit"
                aria-label="Ipadala"
                disabled={!text.trim() || busy}
                className="absolute right-1 bottom-1 flex size-12 cursor-pointer items-center justify-center rounded-full bg-press text-white disabled:cursor-default disabled:bg-rest disabled:text-quiet"
              >
                <Icon name="send" />
              </button>
            </form>
            {!sampleMode && (
              <VoiceButton
                heard={(said) => {
                  // Danger words open Help now without waiting for her to press send.
                  const about = dangerIn(said);
                  if (about) help(said, about);
                  else setText((before) => `${before.trim()} ${said}`.trim().slice(0, MAX_TEXT));
                }}
              />
            )}
            <DemoLabel sampleMode={sampleMode} className="mt-1 text-center" />
          </div>
        </section>
      </main>
      <PatientNav patientKey={patientKey} on="chat" />
    </div>
  );
}
