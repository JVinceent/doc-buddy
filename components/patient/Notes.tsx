"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MAX_TEXT } from "@/lib/limits";
import { agreed, type Point } from "@/lib/notes";
import { dangerIn } from "@/lib/safety";
import type { Approved, ChatReply, NextVisit } from "@/lib/types";
import { sameWords } from "@/lib/words";
import { Go } from "../Go";
import { HelpButton, useHelp } from "../help/HelpProvider";
import { Icon } from "../icons";
import { Mascot } from "../mascot/Mascot";
import { SampleMode } from "../SampleMode";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";
import { useReader } from "./useReader";

const date = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "Asia/Manila" });
const when = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
const LINK = "inline-flex min-h-11 cursor-pointer touch-manipulation items-center font-title text-[16px] font-bold text-press-dark";

type Props = {
  patientKey: string;
  approved: Approved;
  /** null when the plan names no date. */
  visit: NextVisit | null;
  /** What she wrote down to ask. The doctor sees these only once she shares them. */
  questions: string[];
  sampleMode: boolean;
};

/** Mika's notes from the visit: only what the doctor approved, and what she wants to ask next time. */
export function Notes({ patientKey, approved, visit, questions, sampleMode }: Props) {
  const openHelp = useHelp();
  const { plan, asked, by, at, talked } = approved;
  const [shown, setShown] = useState(false);
  const { playing, note, read, stop } = useReader();
  const points = agreed(approved);

  /** The hidden words are read aloud only while they are on the screen. */
  function readAll() {
    read([
      ...(talked ? ["What we talked about.", talked] : []),
      "What we agreed.",
      ...points.flatMap(({ say, when, hidden }) => [say, ...(when ? [when] : []), ...(hidden && shown ? [hidden.text] : [])]),
      ...asked.flatMap(({ question, answer }) => ["You asked.", question, `${by} said.`, answer]),
      "Your next visit.",
      plan.visit,
    ]);
  }

  return (
    <div className="paint flex min-h-svh flex-col">
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col">
        {/* Takes no room, and stays in reach while she scrolls. */}
        <div className="sticky top-5 z-20 flex h-0 items-start justify-end pr-5">
          <HelpButton />
        </div>
        <h1 className="pt-[22px] pr-[130px] pl-6 text-[26px] leading-[32px] tracking-[-0.01em]">
          Your visit with <span className="block text-hair">{by}</span>
        </h1>
        <div className="flex min-h-11 items-center justify-between gap-3 px-6 text-[16px]">
          <p>{date.format(at)}</p>
          <button type="button" aria-pressed={playing} onClick={playing ? stop : readAll} className={`${LINK} gap-[7px] text-[15px]!`}>
            <Icon name={playing ? "pause" : "play"} size={15} />
            {playing ? "Reading…" : "Read it to me"}
          </button>
        </div>
        {note && (
          <p role="status" className="px-6 pb-2 text-[16px]">
            {note}
          </p>
        )}

        {talked && (
          <section className="mx-6 mt-1.5 border-t border-rule pt-[18px] pb-[18px]">
            <h2 className="text-[21px] leading-[28px]">What we talked about</h2>
            <p className="mt-1 leading-[26px]">{talked}</p>
          </section>
        )}

        <section className="relative">
          <div className="mx-6 border-t border-rule pt-[18px] pb-[26px]">
            <h2 className="text-[21px] leading-[28px]">What we agreed</h2>
            <ul className="mt-3.5 flex flex-col gap-5">
              {points.map((point, i) => (
                <PointLine key={i} point={point} last={i === points.length - 1} shown={shown} toggle={() => setShown(!shown)} openHelp={() => openHelp()} />
              ))}
            </ul>
          </div>
          <div className="pointer-events-none absolute right-1.5 bottom-0 h-[106px] w-[118px] overflow-hidden">
            <Mascot viewBox="470 110 1180 1830" className="h-[183px] w-[118px]" />
          </div>
        </section>

        <div className="sheet flex-1 rounded-t-[28px] bg-white px-5 pt-7 pb-7 wrap-anywhere">
          {asked.length > 0 && (
            <section className="mb-6 border-b border-rest pb-6">
              <h2 className="px-1 text-[21px] leading-[28px]">You asked</h2>
              {asked.map(({ question, answer }, i) => (
                <div key={i} className="mt-3 flex flex-col gap-2 leading-[25px]">
                  <p className="bubble max-h-none! max-w-[84%]! rounded-[22px]! rounded-br-[6px]! px-[17px]! py-[11px]! text-[17px]!">{question}</p>
                  <p className="max-w-[84%] self-start rounded-[22px] rounded-bl-[6px] bg-pale px-[17px] py-[11px]">
                    <strong className="block font-title text-[14px] leading-5 text-press-dark">{by}</strong>
                    {answer}
                  </p>
                </div>
              ))}
            </section>
          )}
          <ForNextVisit patientKey={patientKey} by={by} text={plan.visit} visit={visit} questions={questions} />
          <p className="mt-6 border-t border-rest px-1 pt-5 text-[15px] leading-[22px] text-quiet">
            Approved by {by}, {when.format(at)}
          </p>
          <SampleMode on={sampleMode} className="px-1" />
        </div>
      </main>
      <div className="sticky bottom-0 z-10">
        <PatientNav patientKey={patientKey} on="plan" />
      </div>
    </div>
  );
}

function PointLine({ point, last, shown, toggle, openHelp }: { point: Point; last: boolean; shown: boolean; toggle: () => void; openHelp: () => void }) {
  const { say, when, hidden, help } = point;
  return (
    // The last one leaves room for Doc Buddy, so she never covers its words.
    <li className={`relative pl-[23px] wrap-anywhere ${last ? "pr-[92px]" : ""}`}>
      <span aria-hidden="true" className="absolute top-[9px] left-px size-2 rounded-full bg-press" />
      <p className="font-title text-[19px] leading-[26px] font-bold tracking-[-0.01em]">{say}</p>
      {when && <p className="mt-0.5 leading-[25px]">{when}</p>}
      {hidden && (
        <>
          {shown && <p className="mt-1 leading-[25px] font-semibold">{hidden.text}</p>}
          {/* The button is 44px tall for her thumb, so it reaches a little past its words. */}
          <button type="button" aria-pressed={shown} onClick={toggle} className={`${LINK} -mt-1.5 -mb-2.5`}>
            {shown ? "Hide" : hidden.label}
          </button>
        </>
      )}
      {help && (
        <button type="button" onClick={openHelp} className={`${LINK} -mt-1.5 -mb-2.5`}>
          See who to call
        </button>
      )}
    </li>
  );
}

/** The next visit, and a place to write what she wants to ask. It saves the same way as a question from the chat. */
function ForNextVisit({ patientKey, by, text, visit, questions }: { patientKey: string; by: string; text: string; visit: NextVisit | null; questions: string[] }) {
  const router = useRouter();
  const openHelp = useHelp();
  const [words, setWords] = useState("");
  const [added, setAdded] = useState<string[]>([]);
  const [state, setState] = useState<"ready" | "busy" | "saved" | "retry" | "gone">("ready");
  const named = visit && !visit.about && visit.left >= 0 ? visit.day : null;
  const all = [...questions, ...added.filter((one) => !questions.some((saved) => sameWords(saved, one)))];

  async function save() {
    const question = words.trim();
    if (!question || state === "busy") return;
    // The same rules run on the server. Running them here too means Help needs no connection.
    const about = dangerIn(question);
    if (about) {
      setWords("");
      setState("ready");
      return openHelp(about);
    }
    setState("busy");
    try {
      const answer = await fetch(`/api/p/${patientKey}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "save", text: question }),
      });
      if (answer.status === 404) return setState("gone");
      if (answer.status === 403) return router.replace(`/p/${patientKey}`);
      if (!answer.ok) throw new Error();
      const reply = (await answer.json()) as ChatReply;
      setWords("");
      if (reply.kind === "help") {
        setState("ready");
        return openHelp(reply.about);
      }
      setAdded((before) => (all.some((one) => sameWords(one, question)) ? before : [...before, question]));
      setState("saved");
      router.refresh();
    } catch {
      setState("retry");
    }
  }

  if (state === "gone") return <PatientGone />;
  return (
    <section>
      <h2 className="px-1 text-[21px] leading-[28px]">{named ? `For your visit on ${named}` : "For your next visit"}</h2>
      <p className="mt-1.5 px-1 text-[18px]">{named ? text.replace(`${named}, `, "") : text}</p>
      {all.length > 0 && (
        <ul aria-label="What you want to ask">
          {all.map((question) => (
            <li key={question} className="border-b border-rest px-1 py-2.5">
              {question}
            </li>
          ))}
        </ul>
      )}
      <form
        className="relative mt-3"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <input
          aria-label={`Your question for ${by}`}
          autoComplete="off"
          maxLength={MAX_TEXT}
          value={words}
          onChange={(event) => {
            setWords(event.target.value);
            if (state !== "busy") setState("ready");
          }}
          placeholder="What do you want to ask?"
          className={`field h-[54px] rounded-[27px]! py-0! text-[17px]! ${words.trim() ? "pr-[86px]!" : ""}`}
        />
        {words.trim() && (
          <button type="submit" disabled={state === "busy"} className="btn-main absolute top-[5px] right-[5px] min-h-11! rounded-[22px]! px-[18px]! text-[15px]!">
            Save
          </button>
        )}
      </form>
      <div role="status" className="px-1 text-[15px] leading-[22px]">
        {state === "saved" && (
          <p className="mt-2">
            Saved. {by} sees it only if you share it.{" "}
            <Go href={`/p/${patientKey}/share`} className={`${LINK} text-[15px]!`}>
              Review and share
            </Go>
          </p>
        )}
        {state === "retry" && <p className="mt-2">I couldn’t save it yet. Please try again.</p>}
      </div>
    </section>
  );
}
