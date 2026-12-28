"use client";

import { useRouter } from "next/navigation";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { MAX_TEXT } from "@/lib/limits";
import { type Danger, dangerIn } from "@/lib/safety";
import type { ChatReply } from "@/lib/types";
import { plain } from "@/lib/words";
import { Go } from "../Go";
import { HelpButton, useHelp } from "../help/HelpProvider";
import { Icon, Stop } from "../icons";
import { Mascot } from "../mascot/Mascot";
import { useName } from "../NameProvider";
import { SampleMode } from "../SampleMode";
import { chatFor, keepChat, type Reply, type Turn } from "./keptChat";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";
import { useCanRecord, useVoice } from "./useVoice";

const greet = (name: string): Turn => ({ you: "", reply: { says: `Hi ${name}. What do you want to ask about your plan?`, feeling: "welcome" } });
const HELPING = "Thank you for telling me. You are not alone. Help has people you can call now.";
const HELPING_BODY = "Thank you for telling me. Don’t wait for Doc. Call 911 or go to the nearest ER.";
const LATER = "I can’t answer right now. Please try again, or check Notes first.";

const ROUND =
  "absolute right-1.5 bottom-1.5 flex size-11 cursor-pointer touch-manipulation items-center justify-center rounded-full bg-press text-white disabled:cursor-default disabled:bg-rest disabled:text-quiet";

/** How long Doc Buddy moves, in milliseconds. She needs longer to walk into the chat the first time. */
const WALK = 700;
const STEP = 340;
/** The dots stay at least this long, so an instant answer doesn't flash. */
const LOOKING = 1100;

/** Typed answers to "Should I save your question?" */
const YES = /^(yes|yep|yeah|oo|opo|sige|ok|okay)( po| please)*$/;
const NO = /^(no|nope|hindi|huwag|wag|not now)( po| na| lang| thanks| thank you)*$/;

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

export function Chat({ patientKey, ideas, sampleMode }: { patientKey: string; ideas: string[]; sampleMode: boolean }) {
  const router = useRouter();
  const name = useName();
  const openHelp = useHelp();
  const [turns, setTurns] = useState<Turn[]>(() => chatFor(patientKey) ?? [greet(name)]);
  const [text, setText] = useState("");
  const [gone, setGone] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const buddy = useRef<HTMLDivElement>(null);

  const busy = turns.some((turn) => !turn.reply);
  const hello = turns.length === 1;
  const last = turns[turns.length - 1].reply;

  useEffect(() => keepChat(patientKey, turns.filter((turn) => turn.reply)), [patientKey, turns]);

  /** Changes the chat, then slides everything from where it was to where it is now. */
  function change(update: () => void, ms: number) {
    const all = list.current;
    const her = buddy.current;
    const bubble = [...(all?.querySelectorAll<HTMLElement>("[data-hers]") ?? [])].at(-1);
    if (!all || !her || !bubble || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      flushSync(update);
      scroller.current?.scrollTo(0, 0);
      return;
    }

    const count = all.children.length;
    // Read from the page, because an answer can arrive long after the tap that asked for it.
    const first = count === 1;
    const herBefore = her.getBoundingClientRect();
    const before = bubble.getBoundingClientRect();
    for (const one of [all, her, bubble]) for (const moving of one.getAnimations()) moving.cancel();
    flushSync(update);
    // The list is upside down, so 0 is the newest message.
    scroller.current?.scrollTo(0, 0);

    const herNow = her.getBoundingClientRect();
    const now = bubble.getBoundingClientRect();
    const how = { duration: ms, easing: "cubic-bezier(.3, .9, .3, 1)" };
    // On her first message only the greeting moves aside. After that the whole list slides up.
    const slid = first ? 0 : before.top - now.top;
    if (first) {
      const from = `translate(${before.left - now.left}px, ${before.top - now.top}px)`;
      bubble.animate([{ transform: from, opacity: 0.2 }, { opacity: 1, offset: 0.6 }, { transform: "none" }], how);
    } else if (slid) all.animate([{ transform: `translateY(${slid}px)` }, { transform: "none" }], how);
    const back = `translate(${herBefore.left - herNow.left}px, ${herBefore.top - herNow.top - slid}px) scale(${herBefore.width / herNow.width})`;
    her.animate([{ transform: back }, { transform: "none" }], how);

    // New messages come in one after the other: hers, then Doc Buddy's.
    [...all.children].slice(count).forEach((row, i) => {
      row.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], {
        duration: 260,
        delay: i * (ms / 2),
        easing: "ease-out",
        fill: "backwards",
      });
    });
  }

  const add = (turn: Turn) => change(() => setTurns((before) => [...before, turn]), hello ? WALK : STEP);
  const answer = (reply: Reply) => change(() => setTurns((before) => before.map((turn) => (turn.reply ? turn : { ...turn, reply }))), STEP);

  function help(you: string, about: Danger) {
    add({ you, reply: { says: about === "body" ? HELPING_BODY : HELPING, feeling: "listen" } });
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

  const notNow = (you: string) => add({ you, reply: { says: "Okay. I’m right here.", feeling: "welcome" } });

  function say() {
    const words = plain(text);
    if (busy || !last?.canSave) return void send("ask", text);
    if (YES.test(words)) return void send("save", last.canSave, text.trim());
    if (!NO.test(words)) return void send("ask", text);
    setText("");
    notNow(text.trim());
  }

  /** `shown` is what her bubble says, when that isn't what is sent. */
  async function send(action: "ask" | "save", raw: string, shown?: string) {
    const words = raw.trim();
    if (!words) return;
    // The same rules run on the server. Running them here too means Help now needs no connection.
    const about = dangerIn(words);
    if (about) return help(words, about);
    if (busy) return;

    // Only what she shared before, so Doc Buddy can follow along. Messages that opened Help are never sent.
    const earlier = turns.flatMap(({ reply }) => (reply?.heard ? [{ you: reply.heard, says: reply.says }] : [])).slice(-4);
    voice.clear();
    add({ you: shown ?? words });
    setText("");
    const looked = wait(LOOKING);
    try {
      const response = await fetch(`/api/p/${patientKey}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, text: words, earlier }),
      });
      if (response.status === 404) return setGone(true);
      if (response.status === 403) return router.replace(`/p/${patientKey}`);
      if (!response.ok) throw new Error();
      const reply = (await response.json()) as ChatReply;
      if (reply.kind === "help") {
        answer({ says: reply.about === "body" ? HELPING_BODY : HELPING, feeling: "listen" });
        return openHelp(reply.about);
      }
      if (reply.kind === "saved") router.refresh();

      await looked;
      answer({
        says: reply.says,
        feeling: reply.kind === "saved" ? "happy" : reply.kind === "plan" ? "welcome" : "listen",
        source: reply.kind === "plan" ? reply.source : undefined,
        sample: reply.kind === "plan" && reply.sample,
        canSave: reply.kind === "not-covered" || (reply.kind === "heard" && reply.offer) ? words : undefined,
        heard: reply.kind === "heard" ? words : undefined,
        saved: reply.kind === "saved",
      });
    } catch {
      await looked;
      answer({ says: LATER, feeling: "listen", canSave: action === "save" ? words : undefined });
      // Her words go back in the box, unless she is already writing something new.
      if (action === "ask") setText((now) => now || words);
    }
  }

  if (gone) return <PatientGone />;
  // After her first question: one more idea, and a way to say that something hurts.
  const next = ideas.filter((idea) => !turns.some((turn) => turn.you === idea)).slice(0, hello ? 2 : 1);
  const speaking = canRecord && (!text.trim() || voice.step !== "ready");
  const chip = `btn-soft flex-auto ${hello ? "min-h-[50px]" : "min-h-[46px] px-3! text-[15px]!"}`;

  return (
    // Before her first message Doc Buddy fills the space that is left, which is --room. She gets smaller on a short phone.
    <div className="paint flex h-svh flex-col overflow-hidden" style={{ "--room": "clamp(76px, 100svh - 512px, 282px)" } as CSSProperties}>
      <main className="flex min-h-0 flex-1 flex-col">
        <header className="mx-auto flex w-full max-w-[480px] flex-none items-center justify-between gap-3 pt-5 pr-5 pb-2.5 pl-6">
          <div>
            <h1 className="text-[20px] leading-tight">Doc Buddy</h1>
            <div className="flex flex-wrap gap-x-3 text-[14px] leading-snug">
              <p>I’m an AI, not a doctor.</p>
              <SampleMode on={sampleMode} />
            </div>
          </div>
          <HelpButton />
        </header>

        {/* Upside down, so it stays at the newest message when the space below grows. */}
        <div ref={scroller} className="flex min-h-0 flex-1 flex-col-reverse overflow-x-hidden overflow-y-auto overscroll-contain">
          <div className={`relative mx-auto w-full max-w-[480px] flex-none ${hello ? "px-6 pb-[calc(var(--room)+10px)]" : "pt-3 pr-3.5 pb-[18px]"}`}>
            <div ref={list} role="log" aria-label="Chat with Doc Buddy" className="relative z-10 flex flex-col gap-3">
              {turns.flatMap(({ you, reply }, i) => [
                you && (
                  <p key={`you-${i}`} className="bubble ml-[78px] max-h-none! px-[18px]! py-3! text-[17px]!">
                    {you}
                  </p>
                ),
                <div key={`doc-${i}`} className={hello ? "" : "pl-[72px]"}>
                  <Bubble reply={reply} hello={hello} newest={i === turns.length - 1} />
                </div>,
              ])}
            </div>
            {/* One Doc Buddy. She stands beside the newest message. */}
            <div
              ref={buddy}
              className={`pointer-events-none absolute origin-top-left ${
                hello
                  ? "top-[calc(100%-var(--room))] left-[calc(50%-var(--room)*0.525)] h-[calc(var(--room)*1.735)] w-[calc(var(--room)*1.119)]"
                  : "bottom-[15px] left-1.5 h-24 w-[62px]"
              }`}
            >
              <Mascot feeling={last?.feeling ?? "listen"} viewBox="470 110 1180 1830" className="size-full" />
            </div>
          </div>
        </div>

        <section aria-label="You" className="relative flex-none rounded-t-[28px] bg-white">
          <div className={`mx-auto flex w-full max-w-[480px] flex-col gap-2.5 ${hello ? "px-6 pt-6 pb-4 short:pb-2" : "px-4 py-3.5 short:pb-2"}`}>
            {!busy && (
              <div className={`flex gap-2 ${hello ? "flex-col" : ""}`}>
                {last?.canSave ? (
                  <>
                    <button type="button" className="btn-main min-h-[46px]! flex-auto px-3! text-[15px]!" onClick={() => send("save", last.canSave!, "Yes, save it for Doc")}>
                      Yes, save it for Doc
                    </button>
                    <button type="button" className={chip} onClick={() => notNow("Not now")}>
                      Not now
                    </button>
                  </>
                ) : last?.heard ? (
                  // She is sharing something, so no questions about the plan get in the way.
                  <button type="button" className={chip} onClick={() => send("save", last.heard!, "Save this for Doc")}>
                    Save this for Doc
                  </button>
                ) : (
                  <>
                    {last?.saved ? (
                      <Go href={`/p/${patientKey}/share`} className={chip}>
                        Review and share with Doc
                      </Go>
                    ) : (
                      next.map((idea) => (
                        <button key={idea} type="button" className={chip} onClick={() => send("ask", idea)}>
                          {idea}
                        </button>
                      ))
                    )}
                    {!hello && (
                      <Go href={`/p/${patientKey}/pain`} className={chip}>
                        Something hurts
                      </Go>
                    )}
                  </>
                )}
              </div>
            )}
            <form
              className="relative"
              onSubmit={(event) => {
                event.preventDefault();
                say();
              }}
            >
              <label htmlFor="message" className="sr-only">
                Question for Doc Buddy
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
                  say();
                }}
                placeholder={voice.step === "writing" ? "Writing it down…" : canRecord ? "Or say it here…" : "Or type it here…"}
                className="field field-sizing-content block max-h-[120px] min-h-14 rounded-[28px]! py-[15px]! pr-16! pl-[22px]!"
              />
              {speaking ? (
                <button
                  type="button"
                  aria-label={voice.step === "recording" ? "I’m done" : "Speak"}
                  disabled={voice.step === "writing" || (busy && voice.step !== "recording")}
                  onClick={voice.step === "recording" ? voice.stop : voice.start}
                  className={ROUND}
                >
                  {voice.step === "recording" ? <Stop size={17} /> : <Icon name="mic" size={22} />}
                </button>
              ) : (
                <button type="submit" aria-label="Send" disabled={!text.trim() || busy} className={ROUND}>
                  <Icon name="send" />
                </button>
              )}
            </form>
            {(voice.note || voice.step !== "ready") && (
              <p role="status" className="text-center text-[14px] leading-snug text-quiet">
                {voice.note ?? "An AI writes it down. Your voice is not saved."}
              </p>
            )}
          </div>
        </section>
      </main>
      <PatientNav patientKey={patientKey} on="chat" />
    </div>
  );
}

/** One message from Doc Buddy, or three dots while she looks in the plan. */
function Bubble({ reply, hello, newest }: { reply?: Reply; hello: boolean; newest: boolean }) {
  const shape = hello ? "rounded-[28px] px-[22px] py-5 text-[19px]" : `w-fit rounded-[24px] px-[18px] py-[13px] text-[17px] ${newest ? "rounded-bl-[6px]" : ""}`;
  return (
    <div data-hers className={`relative bg-white leading-[1.42] wrap-anywhere ${shape}`}>
      {hello && <span aria-hidden="true" className="absolute -bottom-2 left-1/2 -ml-3 size-6 rotate-45 rounded-[5px] bg-white" />}
      {reply ? (
        <p className="relative font-semibold">{reply.says}</p>
      ) : (
        <p className="flex h-6 items-center gap-1.5">
          <span className="sr-only">Doc Buddy is looking in your plan.</span>
          {[0, 200, 400].map((delay) => (
            <span key={delay} aria-hidden="true" className="size-2 animate-pulse rounded-full bg-quiet" style={{ animationDelay: `${delay}ms` }} />
          ))}
        </p>
      )}
      {reply?.source && (
        <blockquote className="-mx-1.5 mt-2.5 mb-0.5 lit rounded-[18px] bg-pale px-3.5 py-[11px]">
          <p>{reply.source.text}</p>
          <footer className="mt-1 text-[14px] leading-snug text-quiet">
            {reply.sample && "Sample result. "}From your plan. {reply.source.label}
          </footer>
        </blockquote>
      )}
    </div>
  );
}
