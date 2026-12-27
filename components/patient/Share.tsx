"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ShareChoice, Shared } from "@/lib/types";
import { DemoLabel } from "../DemoLabel";
import { HelpButton } from "../help/HelpProvider";
import { Icon, Tick } from "../icons";
import { MOODS } from "./MoodFace";
import { painLine } from "./painNames";
import { PatientGone } from "./PatientGone";

type Notes = { [K in keyof Shared]: NonNullable<Shared[K]> };
type Kind = keyof ShareChoice;

const dayName = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" });
const day = (text: string) => dayName.format(new Date(text));

/** Mia sees exactly what the doctor would get, and picks, before anything is sent. */
export function Share({ patientKey, notes, before }: { patientKey: string; notes: Notes; before: Shared | null }) {
  const router = useRouter();
  const groups: { kind: Kind; name: string; lines: string[] }[] = [
    { kind: "doses", name: "Gamot", lines: notes.doses.map((one) => `${day(one.day)}: ${one.taken ? "Nainom na" : "Mamaya pa"}`) },
    { kind: "moods", name: "Mood", lines: notes.moods.map((one) => `${day(one.day)}: ${MOODS[one.level - 1]}`) },
    { kind: "pains", name: "Masakit sa katawan", lines: notes.pains.map(painLine) },
    { kind: "questions", name: "Mga tanong", lines: notes.questions.map((one) => `“${one}”`) },
  ];
  // What she left out last time stays out until she turns it on, except a newer urgent note. She still sees it before sending.
  const [pick, setPick] = useState<ShareChoice>(() => {
    const on = (kind: Kind) => notes[kind].length > 0 && (!before || before[kind] !== null || (kind === "pains" && notes.pains.some((pain) => pain.urgent && pain.at > before.at)));
    return { doses: on("doses"), moods: on("moods"), pains: on("pains"), questions: on("questions") };
  });
  const [step, setStep] = useState<"pick" | "sending" | "sent" | "stopped" | "retry">("pick");
  const [gone, setGone] = useState(false);
  const some = Object.values(pick).some(Boolean);
  const nothing = groups.every((group) => !group.lines.length);

  async function send() {
    setStep("sending");
    try {
      const answer = await fetch(`/api/p/${patientKey}/share`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(pick) });
      if (answer.status === 404) return setGone(true);
      if (answer.status === 403) return router.replace(`/p/${patientKey}`);
      if (!answer.ok) throw new Error();
      setStep(((await answer.json()) as { shared: boolean }).shared ? "sent" : "stopped");
      router.refresh();
    } catch {
      setStep("retry");
    }
  }

  if (gone) return <PatientGone />;

  return (
    <main className="paint min-h-svh">
      <div className="mx-auto w-full max-w-[480px] px-4 pt-4 pb-6">
        <header className="flex items-center justify-between">
          <Link href={`/p/${patientKey}/today`} aria-label="Bumalik" className="flex size-12 items-center justify-center rounded-full bg-white text-press-dark">
            <Icon name="back" />
          </Link>
          <HelpButton />
        </header>
        <h1 className="mt-5 px-2 text-[26px] leading-[1.24] tracking-[-0.01em]">Ano ang makikita ni Doc?</h1>

        <ul className="mt-4 rounded-[28px] bg-white px-6 py-2">
          {groups.map(({ kind, name, lines }) => (
            <li key={kind} className="py-3">
              <div className="flex min-h-12 items-center justify-between gap-4">
                <span className="text-[18px] font-semibold">{name}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pick[kind]}
                  aria-label={name}
                  disabled={!lines.length || step === "sending"}
                  onClick={() => {
                    setPick({ ...pick, [kind]: !pick[kind] });
                    setStep("pick");
                  }}
                  className="flex h-12 w-14 flex-none cursor-pointer items-center disabled:cursor-default"
                >
                  <span className={`flex h-8 w-14 items-center rounded-full px-[3px] ${pick[kind] ? "justify-end bg-press" : "justify-start bg-rest"}`}>
                    <span className="size-[26px] rounded-full bg-white" />
                  </span>
                </button>
              </div>
              {lines.length ? (
                <ul className={`text-[16px] ${pick[kind] ? "" : "text-quiet line-through"}`}>
                  {lines.map((line, i) => (
                    <li key={i} className="wrap-anywhere">
                      {line}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[16px] text-quiet">Wala pa</p>
              )}
            </li>
          ))}
        </ul>

        <p className="mt-4 px-2">
          <strong>Hindi niya makikita ang usapan natin.</strong> Hindi rin niya ito agad mababasa, kaya kung kailangan mo ng tulong ngayon, pindutin ang Tulong.
        </p>

        <div aria-live="polite" className="mt-4">
          {step === "sent" || step === "stopped" ? (
            <p className="flex items-center gap-3 rounded-[28px] bg-white px-6 py-4 font-semibold">
              <Tick /> {step === "sent" ? "Naibahagi na kay Dra. Cruz." : "Wala nang makikita si Dra. Cruz."}
            </p>
          ) : (
            <button type="button" className="btn-main w-full" disabled={step === "sending" || (!some && !before)} onClick={send}>
              {!some && before ? "Alisin ang ibinahagi ko" : "Ibahagi kay Dra. Cruz"}
            </button>
          )}
          {step === "retry" && <p className="mt-3 px-2">Hindi ko pa naipadala. Pakisubukan ulit.</p>}
          {nothing && <p className="mt-3 px-2">Wala ka pang naisulat. Magsimula sa Ngayon.</p>}
        </div>
        <DemoLabel className="mt-4 text-center" />
      </div>
    </main>
  );
}
