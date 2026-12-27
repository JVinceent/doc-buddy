"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { TodayView } from "@/lib/types";
import { DemoLabel } from "../DemoLabel";
import { HelpButton, QuietHelp } from "../help/HelpProvider";
import { Tick } from "../icons";
import { Mascot } from "../mascot/Mascot";
import { MOODS, MoodFace } from "./MoodFace";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";

const clock = new Intl.DateTimeFormat("en-PH", { timeStyle: "short", timeZone: "Asia/Manila" });

type Step = "dose" | "mood" | "done";
const nextStep = (view: TodayView): Step => (!view.dose ? "dose" : !view.mood ? "mood" : "done");

type Props = { patientKey: string; first: TodayView; sampleMode: boolean };

/** The medicine, then one tap for her mood. She is never scolded for a dose she has not taken. */
export function Today({ patientKey, first, sampleMode }: Props) {
  const router = useRouter();
  const [view, setView] = useState(first);
  const [step, setStep] = useState<Step>(nextStep(first));
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  const [gone, setGone] = useState(false);

  async function note(what: { dose?: "taken" | "later" | null; mood?: number }) {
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
      setStep(news.dose?.value === "taken" && what.dose ? "dose" : nextStep(news));
    } catch {
      setLost(true);
    } finally {
      setBusy(false);
    }
  }

  if (gone) return <PatientGone />;
  const { dose, mood } = view;
  const heavy = mood !== null && mood <= 2;

  return (
    <div className="paint flex min-h-svh flex-col overflow-hidden">
      <main className="mx-auto w-full max-w-[480px] flex-1">
        <div className="relative h-[216px] overflow-hidden">
          <Mascot feeling={step !== "done" ? "welcome" : heavy ? "listen" : "happy"} viewBox="330 150 1388 1100" className="pointer-events-none absolute top-[62px] -right-10 h-[190px] w-[250px]" />
          <header className="relative flex justify-end pt-4 pr-4">
            <HelpButton />
          </header>
          <h1 className="relative mt-3 ml-6 w-[180px] text-[26px] leading-[1.24] tracking-[-0.01em]">{view.hello}</h1>
        </div>

        <div className="relative mx-4 mb-6 flex flex-col gap-4">
          <section aria-live="polite" className="flex min-h-[240px] flex-col rounded-[28px] bg-white p-6">
            {step === "dose" && dose?.value !== "taken" && (
              <>
                <p className="text-[16px] text-quiet">{dose ? "Okay lang. Nandito ito kapag ready ka na." : "Gamot mo ngayon"}</p>
                <h2 className="mt-1 mb-5 text-[21px] leading-[1.35] wrap-anywhere">{view.medicine}</h2>
                <button type="button" className="btn-main mt-auto" disabled={busy} onClick={() => note({ dose: "taken" })}>
                  Nainom ko na
                </button>
                <button type="button" className="btn-text mt-1 -mb-3" disabled={busy} onClick={() => note({ dose: "later" })}>
                  Mamaya pa
                </button>
              </>
            )}
            {step === "dose" && dose?.value === "taken" && (
              <>
                <div className="mb-5 flex items-center gap-3.5">
                  <Tick />
                  <div>
                    <h2 className="text-[21px] leading-[1.3]">Nainom na</h2>
                    <p className="text-[16px] text-quiet">{clock.format(dose.at)}</p>
                  </div>
                </div>
                <button type="button" className="btn-main mt-auto" onClick={() => setStep(mood ? "done" : "mood")}>
                  Okay
                </button>
                <button type="button" className="btn-text mt-1 -mb-3" disabled={busy} onClick={() => note({ dose: null })}>
                  Hindi pa pala
                </button>
              </>
            )}
            {step === "mood" && (
              <>
                <h2 className="text-[24px]">Kumusta ka ngayon?</h2>
                <div className="-mx-3 my-auto grid grid-cols-5 pt-5">
                  {MOODS.map((name, i) => (
                    <button
                      key={name}
                      type="button"
                      disabled={busy}
                      aria-pressed={mood === i + 1}
                      onClick={() => note({ mood: i + 1 })}
                      className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-[16px] py-2 text-center text-[14px] leading-tight ${mood === i + 1 ? "bg-pale font-semibold" : ""}`}
                    >
                      <MoodFace level={i + 1} size={48} />
                      {name}
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === "done" && (
              <>
                <div className="flex items-center gap-3.5">
                  <Tick />
                  <h2 className="text-[21px] leading-[1.3]">Salamat, nasulat ko na.</h2>
                </div>
                <p className="mt-3 mb-5 text-[18px]">
                  {heavy ? "Salamat sa pagsabi na mabigat ngayon. Hindi mo kailangang mag-isa." : "Gusto mo bang magtanong tungkol sa plano mo?"}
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

          <section aria-label="Ngayong araw" className="flex rounded-[28px] bg-white px-4 py-3">
            <Tile name="Gamot" value={dose ? (dose.value === "taken" ? clock.format(dose.at) : "Mamaya pa") : null} open={() => setStep("dose")} />
            <Tile name="Mood" value={mood ? MOODS[mood - 1] : null} open={() => setStep("mood")} />
          </section>

          <div className="grid grid-cols-2 gap-3">
            <Link href={`/p/${patientKey}/pain`} className="btn-soft min-h-14 rounded-[28px] bg-white px-3">
              May masakit ba?
            </Link>
            <Link href={`/p/${patientKey}/share`} className="btn-soft min-h-14 rounded-[28px] bg-white px-3">
              Ibahagi kay Doc
            </Link>
          </div>

          <div className="px-2 text-[16px]">
            <p className="wrap-anywhere">
              <strong>Balik mo:</strong> {view.visit}
            </p>
            <p className="mt-2 text-quiet">Dito lang sa page ang paalalang ito. Hindi ako nagpapadala ng notification.</p>
          </div>
          <DemoLabel sampleMode={sampleMode} className="px-2" />
        </div>
      </main>
      <div className="sticky bottom-0 z-10">
        <PatientNav patientKey={patientKey} on="today" />
      </div>
    </div>
  );
}

function Tile({ name, value, open }: { name: string; value: string | null; open: () => void }) {
  return (
    <button type="button" onClick={open} className="min-h-14 flex-1 cursor-pointer rounded-[16px] px-2 text-left leading-snug">
      <span className="block text-[15px] text-quiet">{name}</span>
      <span className={`block font-title text-[16px] font-bold ${value ? "" : "text-quiet"}`}>{value ?? "Hindi pa"}</span>
    </button>
  );
}
