"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TodayView } from "@/lib/types";
import { firstSentence } from "@/lib/words";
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
const DAYS = 14;

type Step = "dose" | "mood" | "sleep" | "done";
/** What she switched off in Reminders is not asked, but she can still open it below. */
function nextStep({ dose, mood, sleep, remind }: TodayView): Step {
  if (remind.dose && !dose) return "dose";
  if (remind.mood && !mood) return "mood";
  if (remind.mood && !sleep) return "sleep";
  return "done";
}

type Props = { patientKey: string; first: TodayView; tips: boolean; sampleMode: boolean };

/** The medicine, then one tap each for her mood and sleep. She is never scolded for a dose she has not taken. */
export function Today({ patientKey, first, tips, sampleMode }: Props) {
  const router = useRouter();
  const [view, setView] = useState(first);
  const [step, setStep] = useState<Step>(nextStep(first));
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  const [gone, setGone] = useState(false);
  const [tipping, setTipping] = useState(tips);

  function closeTips() {
    setTipping(false);
    // So the tips stay closed when she opens this page again.
    window.history.replaceState(null, "", window.location.pathname);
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
      // After "I took it" the card stays, so she can take it back.
      setStep(what.dose === "taken" || what.dose === null ? "dose" : nextStep(news));
      router.refresh();
    } catch {
      setLost(true);
    } finally {
      setBusy(false);
    }
  }

  if (gone) return <PatientGone />;
  const { dose, mood, sleep, dayNumber, back } = view;
  const taken = dose?.value === "taken";
  const heavy = mood !== null && mood <= 2;
  const noted = dose !== null || mood !== null || sleep !== null;

  const page = (
    <div inert={tipping} className="paint flex min-h-svh flex-col overflow-clip">
      <main className="mx-auto w-full max-w-[480px] flex-1">
        <div className="relative h-[232px]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[240px] overflow-hidden">
            <Mascot
              feeling={step !== "done" ? "welcome" : heavy ? "listen" : "happy"}
              viewBox="0 0 2048 2048"
              className="absolute top-[34px] right-[-68px] size-[350px] max-[380px]:right-[-92px]"
            />
          </div>
          <header className="relative flex items-center justify-between px-5 pt-5">
            <Go
              href={`/p/${patientKey}/share`}
              aria-label="Privacy and reminders"
              className={`flex size-11 items-center justify-center rounded-full bg-white text-press-dark ${tipping ? "invisible" : ""}`}
            >
              <Icon name="menu" size={22} />
            </Go>
            <span data-tip="help">
              <HelpButton />
            </span>
          </header>
          <h1 className="relative mt-6 ml-6 w-[190px] text-[26px] leading-[1.24] tracking-[-0.01em]">{view.hello}</h1>
        </div>

        <div className="relative mx-4 flex flex-col gap-4">
          <section aria-live="polite" className="flex min-h-[256px] flex-col rounded-[28px] bg-white p-6">
            {step === "dose" && !taken && (
              <>
                <p className="text-[16px] text-quiet">{dose ? "That’s okay. It’s here when you’re ready." : "This morning’s medicine"}</p>
                <Medicine text={view.medicine} />
                <div data-tip="dose" className="mt-auto -mb-3.5 flex flex-col gap-0.5">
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
                <button type="button" className="btn-main mt-auto" onClick={() => setStep(nextStep(view))}>
                  Okay
                </button>
                <button type="button" className="btn-text -mb-3.5" disabled={busy} onClick={() => note({ dose: null })}>
                  Not yet, actually
                </button>
              </>
            )}
            {step === "mood" && (
              <>
                <h2 className="text-[24px]">How are you today?</h2>
                <div className="-mx-2 mt-auto flex justify-between">
                  {MOODS.map((name, i) => (
                    <button
                      key={name}
                      type="button"
                      disabled={busy}
                      aria-label={name}
                      aria-pressed={mood === i + 1}
                      onClick={() => note({ mood: i + 1 })}
                      className={`cursor-pointer touch-manipulation rounded-[20px] p-1.5 max-[380px]:p-0.5 ${mood === i + 1 ? "bg-pale" : ""}`}
                    >
                      <MoodFace level={i + 1} />
                    </button>
                  ))}
                </div>
                <p aria-hidden="true" className="mt-2 mb-auto flex justify-between text-[16px] text-quiet">
                  <span>Heavy</span>
                  <span>Light</span>
                </p>
              </>
            )}
            {step === "sleep" && (
              <>
                <h2 className="text-[22px]">How many hours did you sleep?</h2>
                <div className="-mx-2 my-auto flex gap-2">
                  {SLEEPS.map((name, i) => (
                    <button
                      key={name}
                      type="button"
                      disabled={busy}
                      aria-pressed={sleep === i + 1}
                      onClick={() => note({ sleep: i + 1 })}
                      className={`btn-soft min-h-14 flex-1 rounded-[28px] px-1 whitespace-nowrap ${sleep === i + 1 ? "bg-press text-white" : ""}`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === "done" && (
              <>
                <div className="flex items-center gap-3.5">
                  {noted && <Tick large />}
                  <h2 className="text-[24px] leading-[1.25]">{noted ? "Thanks, I wrote it down." : "I’m right here."}</h2>
                </div>
                <p className="mt-3 mb-4 text-[17px]">
                  {heavy
                    ? "Thank you for telling me today feels heavy. You don’t have to be alone."
                    : noted
                      ? "Do you want to ask about your plan?"
                      : "If you want to note something, tap Medicine, Mood or Sleep below."}
                </p>
                <div className="mt-auto flex flex-col gap-2">
                  {heavy && <QuietHelp />}
                  <Go href={`/p/${patientKey}/chat`} className="btn-soft">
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

          <section aria-label="Today" className="grid min-h-[94px] grid-cols-[80fr_126fr_80fr] items-center gap-3 rounded-[28px] bg-white px-6 pt-2.5 pb-1">
            <Tile name="Medicine" value={dose && (taken ? clock.format(dose.at) : "Later")} open={() => setStep("dose")} />
            <Tile name="Mood" value={mood && MOODS[mood - 1]} open={() => setStep("mood")} />
            <Tile name="Sleep" value={sleep && SLEEPS[sleep - 1]} open={() => setStep("sleep")} />
          </section>
        </div>

        <div className="relative mx-10 mt-10 max-[380px]:mx-7">
          <div className="flex flex-wrap justify-between gap-x-2 text-[15px]">
            <p>
              Day {dayNumber}{back && ` of ${DAYS}`}
            </p>
            <p>{back ? `Next visit: ${back}` : "Next visit: see Plan"}</p>
          </div>
          {back && (
            <div aria-hidden="true" className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white">
              <div className="h-full rounded-full bg-done" style={{ width: `${Math.min(100, (dayNumber / DAYS) * 100)}%` }} />
            </div>
          )}
        </div>
        <div className="relative flex flex-col items-center pt-2 pb-1">
          <Go href={`/p/${patientKey}/pain`} className="btn-text">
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
      {tipping && <Tips close={closeTips} />}
    </>
  );
}

/** The doctor's words, with the amount in large letters when they split neatly. */
function Medicine({ text }: { text: string | null }) {
  if (text === null) {
    return (
      <>
        <h2 className="mt-0.5 text-[24px] leading-[1.25]">Hi Mika, do you have a moment?</h2>
        <p className="mt-1 mb-5">It’s time for your medicine. The details are in Plan.</p>
      </>
    );
  }
  const comma = firstSentence(text)[0].indexOf(", ");
  if (comma < 1 || comma > 24) return <h2 className="mt-1 mb-5 text-[21px] leading-[1.35] wrap-anywhere">{text}</h2>;
  return (
    <>
      <h2 className="mt-0.5 text-[26px] leading-[1.25] wrap-anywhere">{text.slice(0, comma)}</h2>
      <p className="mt-0.5 mb-5 wrap-anywhere first-letter:uppercase">{text.slice(comma + 2)}</p>
    </>
  );
}

function Tile({ name, value, open }: { name: string; value: string | null | 0; open: () => void }) {
  return (
    <button type="button" onClick={open} className="flex min-h-16 min-w-0 cursor-pointer touch-manipulation flex-col justify-center text-left leading-[1.35]">
      <span className="text-[15px] text-quiet">{name}</span>
      <span className={`font-title text-[15px] font-bold ${value ? "" : "text-quiet"}`}>{value || "Not yet"}</span>
    </button>
  );
}
