"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TodayView } from "@/lib/types";
import { firstSentence } from "@/lib/words";
import { HelpButton, QuietHelp } from "../help/HelpProvider";
import { Icon, Tick } from "../icons";
import { Mascot } from "../mascot/Mascot";
import { SampleMode } from "../SampleMode";
import { MOODS, MoodFace, SLEEPS } from "./MoodFace";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";
import { Tips, useFirstTime } from "./Tips";

const clock = new Intl.DateTimeFormat("en-PH", { timeStyle: "short", timeZone: "Asia/Manila" });
const DAYS = 14;

type Step = "dose" | "mood" | "sleep" | "done";
/** What she switched off in Mga paalala is not asked, but she can still open it below. */
function nextStep({ dose, mood, sleep, remind }: TodayView): Step {
  if (remind.dose && !dose) return "dose";
  if (remind.mood && !mood) return "mood";
  if (remind.mood && !sleep) return "sleep";
  return "done";
}

type Props = { patientKey: string; first: TodayView; sampleMode: boolean };

/** The medicine, then one tap each for her mood and sleep. She is never scolded for a dose she has not taken. */
export function Today({ patientKey, first, sampleMode }: Props) {
  const router = useRouter();
  const [view, setView] = useState(first);
  const [step, setStep] = useState<Step>(nextStep(first));
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  const [gone, setGone] = useState(false);
  const [firstTime, seen] = useFirstTime(patientKey);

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
      // After "Nainom ko na" the card stays, so she can take it back.
      setStep(what.dose === "taken" || what.dose === null ? "dose" : nextStep(news));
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
  const tips = firstTime && step === "dose" && !dose;

  return (
    <>
      <div inert={tips} className="paint flex min-h-svh flex-col overflow-clip">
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
              <Link
                href={`/p/${patientKey}/share`}
                aria-label="Privacy at mga paalala"
                className={`flex size-11 items-center justify-center rounded-full bg-white text-press-dark ${tips ? "invisible" : ""}`}
              >
                <Icon name="user" size={22} />
              </Link>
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
                  <p className="text-[16px] text-quiet">{dose ? "Okay lang. Nandito ito kapag ready ka na." : "Gamot mo ngayon"}</p>
                  <Medicine text={view.medicine} />
                  <div data-tip="dose" className="mt-auto">
                    <button type="button" className="btn-main w-full" disabled={busy} onClick={() => note({ dose: "taken" })}>
                      Nainom ko na
                    </button>
                    <button type="button" className="btn-text -mb-3.5 w-full" disabled={busy} onClick={() => note({ dose: "later" })}>
                      Mamaya pa
                    </button>
                  </div>
                </>
              )}
              {step === "dose" && taken && (
                <>
                  <div className="flex items-center gap-3.5">
                    <Tick large />
                    <div>
                      <h2 className="text-[26px] leading-[1.25]">Nainom na</h2>
                      <p className="text-[17px] text-quiet">{clock.format(dose.at)}</p>
                    </div>
                  </div>
                  <button type="button" className="btn-main mt-auto" onClick={() => setStep(nextStep(view))}>
                    Okay
                  </button>
                  <button type="button" className="btn-text -mb-3.5" disabled={busy} onClick={() => note({ dose: null })}>
                    Hindi pa pala
                  </button>
                </>
              )}
              {step === "mood" && (
                <>
                  <h2 className="text-[24px]">Kumusta ka ngayon?</h2>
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
                    <span>Mabigat</span>
                    <span>Magaan</span>
                  </p>
                </>
              )}
              {step === "sleep" && (
                <>
                  <h2 className="text-[22px]">Ilang oras ang tulog mo?</h2>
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
                    <h2 className="text-[24px] leading-[1.25]">{noted ? "Salamat, nasulat ko na." : "Nandito lang ako."}</h2>
                  </div>
                  <p className="mt-3 mb-4 text-[17px]">
                    {heavy
                      ? "Salamat sa pagsabi na mabigat ngayon. Hindi mo kailangang mag-isa."
                      : noted
                        ? "Gusto mo bang magtanong tungkol sa plano mo?"
                        : "Kung gusto mong magsulat, i-tap ang Gamot, Mood o Tulog sa baba."}
                  </p>
                  <div className="mt-auto flex flex-col gap-2">
                    {heavy && <QuietHelp />}
                    <Link href={`/p/${patientKey}/chat`} className="btn-soft">
                      Kausapin si Doc Buddy
                    </Link>
                  </div>
                </>
              )}
              {lost && (
                <p role="status" className="mt-3">
                  Hindi ko pa naisulat. Pakisubukan ulit.
                </p>
              )}
            </section>

            <section aria-label="Ngayong araw" className="grid min-h-[94px] grid-cols-[80fr_126fr_80fr] items-center gap-3 rounded-[28px] bg-white px-6 pt-2.5 pb-1">
              <Tile name="Gamot" value={dose && (taken ? clock.format(dose.at) : "Mamaya")} open={() => setStep("dose")} />
              <Tile name="Mood" value={mood && MOODS[mood - 1]} open={() => setStep("mood")} />
              <Tile name="Tulog" value={sleep && SLEEPS[sleep - 1]} open={() => setStep("sleep")} />
            </section>
          </div>

          <div className="relative mx-10 mt-10 max-[380px]:mx-7">
            <div className="flex flex-wrap justify-between gap-x-2 text-[15px]">
              <p>
                Ika-{dayNumber} araw{back && ` sa ${DAYS}`}
              </p>
              <p>{back ? `Balik kay Doc: mga ${back}` : "Balik kay Doc: nasa Plano"}</p>
            </div>
            {back && (
              <div aria-hidden="true" className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white">
                <div className="h-full rounded-full bg-done" style={{ width: `${Math.min(100, (dayNumber / DAYS) * 100)}%` }} />
              </div>
            )}
          </div>
          <div className="relative flex flex-col items-center pt-2 pb-1">
            <Link href={`/p/${patientKey}/pain`} className="btn-text">
              May masakit ba?
            </Link>
            <SampleMode on={sampleMode} className="-mt-2" />
          </div>
        </main>
        <div className="sticky bottom-0 z-10">
          <PatientNav patientKey={patientKey} on="today" />
        </div>
      </div>
      {tips && <Tips done={seen} />}
    </>
  );
}

/** The doctor's words, with the amount in large letters when they split neatly. */
function Medicine({ text }: { text: string | null }) {
  if (text === null) {
    return (
      <>
        <h2 className="mt-0.5 text-[24px] leading-[1.25]">Hi Mia, may sandali ka ba?</h2>
        <p className="mt-1 mb-5">Oras na ng gamot mo. Nasa Plano ang detalye.</p>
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
      <span className={`font-title text-[15px] font-bold ${value ? "" : "text-quiet"}`}>{value || "Hindi pa"}</span>
    </button>
  );
}
