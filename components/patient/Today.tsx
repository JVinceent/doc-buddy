"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { NextVisit, TodayView } from "@/lib/types";
import { DemoNote } from "../DemoNote";
import { Go } from "../Go";
import { HelpButton, QuietHelp } from "../help/HelpProvider";
import { Icon, Tick } from "../icons";
import { Mascot } from "../mascot/Mascot";
import { SampleMode } from "../SampleMode";
import { Tips } from "../Tips";
import { MOODS, MoodFace, SLEEPS } from "./MoodFace";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";

const clock = new Intl.DateTimeFormat("en-PH", { timeStyle: "short", timeZone: "Asia/Manila" });

type Step = "mood" | "dose" | "sleep" | "done";
/**
 * One question at a time, and how she is comes first. `passed` is what she skipped or put off since she opened the page,
 * so "Later" is asked again next time. What she switched off in Reminders is not asked, but she can still open it at the end.
 */
function nextStep({ dose, mood, sleep, remind }: TodayView, passed: Step[]): Step {
  if (remind.mood && !mood && !passed.includes("mood")) return "mood";
  if (remind.dose && dose?.value !== "taken" && !passed.includes("dose")) return "dose";
  if (remind.mood && !sleep && !passed.includes("sleep")) return "sleep";
  return "done";
}

const HEAVY = "Thank you for telling me today feels heavy. You don’t have to be alone.";

type Props = { patientKey: string; first: TodayView; note: boolean; tips: boolean; sampleMode: boolean };

/** One card: how she is, the medicine, then her sleep. She is never scolded for a dose she has not taken. */
export function Today({ patientKey, first, note: demoNote, tips, sampleMode }: Props) {
  const router = useRouter();
  const [view, setView] = useState(first);
  const [passed, setPassed] = useState<Step[]>([]);
  const [step, setStep] = useState<Step>(nextStep(first, []));
  /** Thanks her for the mood she just noted, above the next question. */
  const [thanks, setThanks] = useState<string | null>(null);
  const [named, setNamed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  const [gone, setGone] = useState(false);
  const [intro, setIntro] = useState<"note" | "tips" | null>(demoNote ? "note" : tips ? "tips" : null);

  function closeIntro() {
    if (intro === "note" && tips) return setIntro("tips");
    setIntro(null);
    // So it stays closed when she opens this page again.
    window.history.replaceState(null, "", window.location.pathname);
  }

  /** Goes on without an answer. */
  function pass(one: Step, news = view) {
    const now = [...passed, one];
    setPassed(now);
    setStep(nextStep(news, now));
  }

  async function note(what: { dose?: "taken" | "later" | null; mood?: number; sleep?: number }) {
    if (busy) return;
    setBusy(true);
    setLost(false);
    try {
      const answer = await fetch(`/api/p/${patientKey}/today`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(what),
      });
      if (answer.status === 404) return setGone(true);
      if (answer.status === 403) return router.replace(`/p/${patientKey}`);
      if (!answer.ok) throw new Error();
      const news = (await answer.json()) as TodayView;
      setView(news);
      setThanks(what.mood ? (what.mood <= 2 ? HEAVY : "Thanks, I wrote it down.") : null);
      if (what.dose === null) setStep("dose");
      else if (what.dose === "later") pass("dose", news);
      else setStep(nextStep(news, passed));
      router.refresh();
    } catch {
      setLost(true);
    } finally {
      setBusy(false);
    }
  }

  if (gone) return <PatientGone />;
  const { dose, mood, sleep, medicine, visit } = view;
  const [greeting, name] = view.hello.split(", ");
  const taken = dose?.value === "taken";
  const heavy = mood !== null && mood <= 2;
  const noted = dose !== null || mood !== null || sleep !== null;

  const page = (
    <div inert={intro !== null} className="paint flex min-h-svh flex-col overflow-clip">
      <main className="mx-auto w-full max-w-[480px] flex-1">
        <div className="relative h-[256px]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[264px] overflow-hidden">
            <Mascot
              feeling={heavy ? "listen" : step === "done" ? "happy" : "welcome"}
              viewBox="0 0 2048 2048"
              className="absolute top-[58px] right-[-84px] size-[350px] max-[380px]:right-[-92px]"
            />
          </div>
          <header className="relative flex items-center justify-between px-5 pt-5">
            <Go
              href={`/p/${patientKey}/share`}
              aria-label="Privacy and reminders"
              className={`flex size-11 items-center justify-center rounded-full bg-white text-press-dark ${intro === "tips" ? "invisible" : ""}`}
            >
              <Icon name="menu" size={22} />
            </Go>
            <span data-tip="help">
              <HelpButton />
            </span>
          </header>
          {/* Two lines: the greeting, then her name. "Good afternoon," is the longest and still clears Doc Buddy's hair. */}
          <h1 className="relative mt-8 ml-6 w-fit text-[24px] leading-[1.28] tracking-[-0.01em] whitespace-nowrap max-[380px]:text-[22px]">
            {greeting},
            <span className="block text-[38px] leading-[1.15] max-[380px]:text-[34px]">{name}</span>
          </h1>
        </div>

        <section aria-live="polite" className="relative mx-4 flex min-h-[272px] flex-col rounded-[28px] bg-white p-6">
          {thanks && (step === "dose" || step === "sleep") && <p className="mb-2 text-[16px] text-quiet">{thanks}</p>}
          {step === "mood" && (
            <>
              <h2 className="text-[23px] leading-[1.28]">How are you today?</h2>
              <div data-tip="mood" className="-mx-3 my-auto flex">
                {MOODS.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    disabled={busy}
                    aria-pressed={mood === i + 1}
                    onClick={() => note({ mood: i + 1 })}
                    className={`flex min-w-0 flex-1 cursor-pointer touch-manipulation flex-col items-center gap-2 rounded-[18px] px-0.5 py-2 text-[13px] leading-[1.2] font-semibold ${mood === i + 1 ? "bg-pale text-press-dark" : "text-quiet"}`}
                  >
                    <MoodFace level={i + 1} />
                    {/* "A bit" goes on its own line, so the long names break the same way. */}
                    <span>
                      {name.startsWith("A bit ") ? (
                        <>
                          A bit <br />
                          {name.slice(6)}
                        </>
                      ) : (
                        name
                      )}
                    </span>
                  </button>
                ))}
              </div>
              <Skip busy={busy} skip={() => pass("mood")} />
            </>
          )}
          {step === "dose" && !taken && (
            <>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-[22px] leading-[1.28]">Your morning medicine</h2>
                {medicine !== null && (
                  <button type="button" aria-expanded={named} onClick={() => setNamed(!named)} className="btn-soft min-h-11 flex-none rounded-[22px] px-4 text-[15px]">
                    {named ? "Hide" : "Show"}
                  </button>
                )}
              </div>
              {/* The name waits for a tap, in case someone is beside her. */}
              {medicine === null ? <p className="mt-2">The details are in Notes.</p> : named && <p className="mt-2 font-semibold wrap-anywhere">{medicine}</p>}
              <div className="mt-auto -mb-3.5 flex flex-col gap-0.5 pt-5">
                <button type="button" className="btn-main" disabled={busy} onClick={() => note({ dose: "taken" })}>
                  I took it
                </button>
                <button type="button" className="btn-text min-h-11!" disabled={busy} onClick={() => note({ dose: "later" })}>
                  Later
                </button>
              </div>
            </>
          )}
          {step === "dose" && taken && (
            <>
              <div className="flex items-center gap-3.5">
                <Tick large />
                <div>
                  <h2 className="text-[26px] leading-[1.25]">Taken</h2>
                  <p className="text-[17px] text-quiet">{clock.format(dose.at)}</p>
                </div>
              </div>
              <button type="button" className="btn-main mt-auto" onClick={() => setStep(nextStep(view, passed))}>
                Okay
              </button>
              <button type="button" className="btn-text -mb-3.5" disabled={busy} onClick={() => note({ dose: null })}>
                Not yet, actually
              </button>
            </>
          )}
          {step === "sleep" && (
            <>
              <h2 className="text-[22px] leading-[1.28]">How many hours did you sleep?</h2>
              <div className="-mx-2 my-auto flex gap-2 py-4">
                {SLEEPS.map((name, i) => (
                  <button
                    key={name}
                    type="button"
                    disabled={busy}
                    aria-pressed={sleep === i + 1}
                    onClick={() => note({ sleep: i + 1 })}
                    className={`btn-soft min-h-14 flex-1 rounded-[28px] px-1 whitespace-nowrap max-[380px]:text-[14px] ${sleep === i + 1 ? "bg-press text-white" : ""}`}
                  >
                    {name}
                  </button>
                ))}
              </div>
              <Skip busy={busy} skip={() => pass("sleep")} />
            </>
          )}
          {step === "done" && (
            <>
              <h2 className="text-[23px] leading-[1.28]">{noted ? "That’s all for today." : "I’m right here."}</h2>
              {heavy && <p className="mt-2 text-[17px]">{HEAVY}</p>}
              <div className="my-2">
                <Line name="Medicine" value={dose && (taken ? `Taken, ${clock.format(dose.at)}` : "Later")} open={() => setStep("dose")} />
                <Line name="Mood" value={mood && MOODS[mood - 1]} open={() => setStep("mood")} />
                <Line name="Sleep" value={sleep && `${SLEEPS[sleep - 1]} hours`} open={() => setStep("sleep")} />
              </div>
              <div className="mt-auto flex flex-col gap-2">
                {heavy && <QuietHelp />}
                <Go href={`/p/${patientKey}/chat`} className="btn-soft lit">
                  Talk to Doc Buddy
                </Go>
              </div>
            </>
          )}
          {lost && (
            <p role="status" className="mt-3">
              I haven’t written it down yet. Please try again.
            </p>
          )}
        </section>

        <Visit visit={visit} />
        <div className="relative flex flex-col items-center pt-2 pb-1">
          <Go href={`/p/${patientKey}/pain`} className="btn-soft mt-3 mb-2 bg-white px-6">
            Does anything hurt?
          </Go>
          <SampleMode on={sampleMode} className="-mt-2" />
        </div>
      </main>
      <div className="sticky bottom-0 z-10">
        <PatientNav patientKey={patientKey} on="today" />
      </div>
    </div>
  );
  return (
    <>
      {page}
      {intro === "note" && <DemoNote close={closeIntro} sampleMode={sampleMode} />}
      {intro === "tips" && <Tips close={closeIntro} />}
    </>
  );
}

const Skip = ({ busy, skip }: { busy: boolean; skip: () => void }) => (
  <button type="button" className="btn-text mt-auto -mb-3.5 min-h-11!" disabled={busy} onClick={skip}>
    Skip
  </button>
);

/** One thing she noted, or a dash. A tap opens it again. */
function Line({ name, value, open }: { name: string; value: string | null | 0; open: () => void }) {
  return (
    <button type="button" onClick={open} className="flex min-h-11 w-full cursor-pointer touch-manipulation items-center justify-between gap-3 text-left">
      <span className="text-quiet">{name}</span>
      <span className="font-title text-[15px] font-bold text-press">
        {value || (
          <>
            <span aria-hidden="true">–</span>
            <span className="sr-only">nothing noted</span>
          </>
        )}
      </span>
    </button>
  );
}

/** The wait until the next visit. It never counts days of medicine, so the end can't look like a day to stop. */
function Visit({ visit }: { visit: NextVisit | null }) {
  if (!visit) return <p className="relative mx-10 mt-9 max-[380px]:mx-7">Next visit: see Plan</p>;
  const { left, about, day, done } = visit;
  const words =
    left > 0 ? `${about ? "About " : ""}${left} ${left === 1 ? "day" : "days"} until you see Dra. Cruz` : left === 0 ? "You see Dra. Cruz today" : "Your last planned visit";
  return (
    <div className="relative mx-10 mt-9 max-[380px]:mx-7">
      <div className="flex flex-wrap justify-between gap-x-3 text-[16px]">
        <p className="font-bold">{words}</p>
        <p>{day}</p>
      </div>
      <div aria-hidden="true" className="mt-3 h-3 overflow-hidden rounded-full bg-white">
        <div className="h-full rounded-full bg-done" style={{ width: `${done * 100}%` }} />
      </div>
    </div>
  );
}
