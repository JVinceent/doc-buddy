"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { type Danger, dangerIn } from "@/lib/safety";
import type { ChatReply } from "@/lib/types";
import { Go } from "../Go";
import { HelpButton, useHelp } from "../help/HelpProvider";
import { Icon } from "../icons";
import { type Feeling, Mascot } from "../mascot/Mascot";
import { SampleMode } from "../SampleMode";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";
import { useCanRecord, useVoice } from "./useVoice";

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

const HELLO: Talk = { you: "", says: "Hi Mika. Ano ang gusto mong itanong tungkol sa plano mo?", feeling: "welcome" };
const HELPING = "Salamat at sinabi mo. Hindi ka mag-isa. Nasa Tulong ang mga puwede mong tawagan ngayon.";
const HELPING_BODY = "Salamat at sinabi mo. Huwag nang hintayin si Doc. Tumawag sa 911 o pumunta sa pinakamalapit na ER.";
const LATER = "Hindi ako makasagot ngayon. Pakisubukan ulit, o tingnan mo muna ang Plan.";

const CHIP = "btn-soft min-h-[50px] w-full rounded-[25px]";
const ROUND =
  "absolute right-1.5 bottom-1.5 flex size-11 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-press text-white disabled:cursor-default disabled:bg-rest disabled:text-quiet";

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

  const canRecord = useCanRecord() && !sampleMode;
  const voice = useVoice(patientKey, (said) => {
    // Danger words open Help now without waiting for her to press send.
    const about = dangerIn(said);
    if (about) help(said, about);
    else setText((before) => `${before.trim()} ${said}`.trim().slice(0, MAX_TEXT));
  });

  async function send(action: "ask" | "save", raw: string) {
    const words = raw.trim();
    if (!words || busy) return;
    // The same rules run on the server. Running them here too means Help now needs no connection.
    const about = dangerIn(words);
    if (about) return help(words, about);

    voice.clear();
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
      if (reply.kind === "saved") router.refresh();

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
  // After her first question: one more idea, and a way to say that something hurts.
  const talking = talk.you !== "" || talk.saved;
  const next = ideas.filter((idea) => !used.includes(idea)).slice(0, talking ? 1 : 2);
  const speaking = canRecord && (!text.trim() || voice.step !== "ready");
  // She gets smaller when her answer is long, or the phone is short.
  const room = talk.source ? "clamp(110px, 100svh - 660px, 282px)" : "clamp(130px, 100svh - 562px, 282px)";

  return (
    <div className="paint flex min-h-svh flex-col overflow-hidden">
      <main className="flex flex-1 flex-col">
        <header className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 pt-5 pr-5 pl-6">
          <div>
            <h1 className="text-[20px] leading-tight">Doc Buddy</h1>
            <div className="flex flex-wrap gap-x-3 text-[14px] leading-snug">
              <p>AI ako, hindi doktor.</p>
              <SampleMode on={sampleMode} />
            </div>
          </div>
          <HelpButton />
        </header>

        <div className="mx-auto mt-3 flex w-full max-w-[480px] flex-1 flex-col justify-end">
          <div role="status" className="relative z-10 mx-6 rounded-[28px] bg-white px-[22px] py-5">
            <span aria-hidden="true" className="absolute -bottom-2 left-1/2 -ml-3 size-6 rotate-45 rounded-[5px] bg-white" />
            <p className="relative text-[19px] leading-[1.42] font-semibold">{talk.says}</p>
            {talk.source && (
              <blockquote className="relative mt-3 max-h-[240px] overflow-y-auto rounded-[20px] bg-pale px-4 py-3 wrap-anywhere">
                <p className="text-[18px] leading-[1.42]">{talk.source.text}</p>
                <footer className="mt-1.5 text-[15px] leading-snug text-quiet">{talk.sample && "Sample result. "}Mula sa plano mo. {talk.source.label}</footer>
              </blockquote>
            )}
          </div>
          <div className="relative -mt-0.5 -mb-2 flex-none" style={{ height: room }}>
            <Mascot feeling={talk.feeling} viewBox="330 190 1388 975" className="pointer-events-none absolute inset-0" />
          </div>
        </div>

        <section aria-label="Ikaw" className="relative rounded-t-[32px] bg-white">
          <div className="mx-auto flex w-full max-w-[480px] flex-col gap-2 px-6 pt-7 pb-4 short:pb-2">
            {talk.you && <p className="bubble -mt-14 mb-1 max-h-[96px]! max-w-[85%]!">{talk.you}</p>}
            {talk.saved && (
              <Go href={`/p/${patientKey}/share`} className={CHIP}>
                Tingnan at ibahagi kay Doc
              </Go>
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
              <>
                {next.map((idea) => (
                  <button key={idea} type="button" className={CHIP} disabled={busy} onClick={() => send("ask", idea)}>
                    {idea}
                  </button>
                ))}
                {talking && (
                  <Go href={`/p/${patientKey}/pain`} className={CHIP}>
                    May nararamdaman ako
                  </Go>
                )}
              </>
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
                placeholder={voice.step === "writing" ? "Isinusulat ko na…" : canRecord ? "O sabihin mo rito…" : "O isulat mo rito…"}
                className="field field-sizing-content block max-h-[120px] min-h-14 rounded-[28px]! py-[15px]! pr-16! pl-[22px]!"
              />
              {speaking ? (
                <button
                  type="button"
                  aria-label={voice.step === "recording" ? "Tapos na ako" : "Magsalita"}
                  disabled={voice.step === "writing" || busy}
                  onClick={voice.step === "recording" ? voice.stop : voice.start}
                  className={ROUND}
                >
                  {voice.step === "recording" ? <span className="animate-pulse font-title font-bold">{voice.left}</span> : <Icon name="mic" size={22} />}
                </button>
              ) : (
                <button type="submit" aria-label="Ipadala" disabled={!text.trim() || busy} className={ROUND}>
                  <Icon name="send" />
                </button>
              )}
            </form>
            {(voice.note || voice.step !== "ready") && (
              <p role="status" className="text-center text-[14px] leading-snug text-quiet">
                {voice.note ?? "Isang AI ang magsusulat. Hindi sine-save ang boses."}
              </p>
            )}
          </div>
        </section>
      </main>
      <PatientNav patientKey={patientKey} on="chat" />
    </div>
  );
}
