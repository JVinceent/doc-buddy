"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { needsHelpNow } from "@/lib/pain";
import type { Pain } from "@/lib/types";
import { DemoLabel } from "../DemoLabel";
import { HelpButton, useHelp } from "../help/HelpProvider";
import { Icon, Tick } from "../icons";
import { Mascot } from "../mascot/Mascot";
import { PatientGone } from "./PatientGone";

type Area = Pain["area"];

/** Where each mark sits on the drawing: from the middle, from the top, and its size. */
const SPOTS: { area: Exclude<Area, "whole">; name: string; x: number; y: number; size: number; label: string }[] = [
  { area: "head", name: "Ulo", x: 0, y: 59, size: 56, label: "left-2 top-[50px]" },
  { area: "arm", name: "Braso", x: -48, y: 237, size: 34, label: "left-2 top-[164px]" },
  { area: "back", name: "Likod", x: 0, y: 235, size: 164, label: "left-2 top-[296px]" },
  { area: "chest", name: "Dibdib", x: 0, y: 212, size: 44, label: "right-2 top-[136px]" },
  { area: "belly", name: "Tiyan", x: 0, y: 269, size: 50, label: "right-2 top-[284px]" },
  { area: "leg", name: "Binti", x: 0, y: 346, size: 46, label: "right-2 top-[344px]" },
];
const SINCE: { since: Pain["since"]; name: string }[] = [
  { since: "now", name: "Ngayon lang" },
  { since: "today", name: "Kanina" },
  { since: "yesterday", name: "Kahapon" },
  { since: "days", name: "Ilang araw na" },
];
const SIGNS = ["Hirap akong huminga", "Hinimatay ako o parang hihimatayin", "Namamanhid o nanghihina ang kalahati ng katawan ko"];

type Step = "where" | "level" | "since" | "signs" | "saved" | "urgent";
const BACK: Partial<Record<Step, Step>> = { level: "where", since: "level", signs: "since", urgent: "where" };

/** Mia marks where it hurts on Doc Buddy, then answers three short questions. */
export function PainDrawing({ patientKey }: { patientKey: string }) {
  const router = useRouter();
  const openHelp = useHelp();
  const [step, setStep] = useState<Step>("where");
  const [area, setArea] = useState<Area>("whole");
  const [level, setLevel] = useState(3);
  const [since, setSince] = useState<Pain["since"]>("now");
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  const [gone, setGone] = useState(false);
  const home = `/p/${patientKey}/today`;

  function urgent() {
    setStep("urgent");
    openHelp();
  }

  function choose(picked: Area) {
    setArea(picked);
    setLost(false);
    // The same rules run on the server. Running them here too means Help now needs no connection.
    if (needsHelpNow({ area: picked })) urgent();
    else setStep("level");
  }

  /** A tap on the drawing picks the nearest place. */
  function tap(event: React.MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top;
    const front = SPOTS.filter((spot) => spot.area !== "back");
    const far = (spot: (typeof SPOTS)[number]) => Math.hypot(spot.area === "arm" ? Math.abs(x) - 72 : x - spot.x, y - spot.y);
    if (Math.abs(x) < 125) choose(front.reduce((best, spot) => (far(spot) < far(best) ? spot : best)).area);
  }

  async function save(signs: boolean) {
    if (needsHelpNow({ area, level, signs })) return urgent();
    setBusy(true);
    setLost(false);
    try {
      const answer = await fetch(`/api/p/${patientKey}/pain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ area, level, since, signs }),
      });
      if (answer.status === 404) return setGone(true);
      if (answer.status === 403) return router.replace(`/p/${patientKey}`);
      if (!answer.ok) throw new Error();
      if (((await answer.json()) as { kind: string }).kind === "help") return urgent();
      setStep("saved");
    } catch {
      setLost(true);
    } finally {
      setBusy(false);
    }
  }

  if (gone) return <PatientGone />;
  const back = BACK[step];
  const first = step === "where";
  const spot = SPOTS.find((one) => one.area === area);
  const round = "flex size-12 items-center justify-center rounded-full bg-white text-press-dark";

  return (
    <main className="paint flex min-h-svh flex-col overflow-hidden">
      <header className="mx-auto flex w-full max-w-[480px] items-center justify-between px-4 pt-4">
        {back ? (
          <button type="button" aria-label="Bumalik" className={`${round} cursor-pointer`} onClick={() => setStep(back)}>
            <Icon name="back" />
          </button>
        ) : (
          <Link href={home} aria-label="Bumalik" className={round}>
            <Icon name="back" />
          </Link>
        )}
        <HelpButton />
      </header>

      {first && <h1 className="mt-5 px-6 text-center text-[26px] leading-[1.24] tracking-[-0.01em]">Saan masakit?</h1>}

      <div className={`relative mx-auto w-full max-w-[390px] flex-none ${first ? "mt-5 h-[400px]" : "mt-2 h-[290px] overflow-hidden"}`}>
        {/* While she answers, the drawing moves up so the mark stays in view above the card. */}
        <div onClick={first ? tap : undefined} className={`absolute inset-x-0 top-0 h-[381px] ${first ? "cursor-pointer" : area === "head" ? "" : "-translate-y-[95px]"}`}>
          {!first && spot?.area === "back" && <Mark spot={spot} />}
          <Mascot feeling={step === "saved" ? "happy" : first ? "welcome" : "listen"} viewBox="380 120 1288 1812" className="pointer-events-none absolute inset-0" />
          {!first && spot && spot.area !== "back" && <Mark spot={spot} />}
        </div>
        {first &&
          SPOTS.map(({ area: place, name, label }) => (
            <button key={place} type="button" onClick={() => choose(place)} className={`btn-soft absolute w-[72px] bg-white px-0 text-[15px] ${label}`}>
              {name}
            </button>
          ))}
      </div>

      {first ? (
        <div className="mx-auto mt-4 pb-4 text-center">
          <button type="button" className="btn-text text-press-dark" onClick={() => choose("whole")}>
            Buong katawan
          </button>
          <DemoLabel />
        </div>
      ) : (
        <section aria-live="polite" className="relative flex flex-1 rounded-t-[32px] bg-white">
          <div className="mx-auto flex w-full max-w-[480px] flex-col px-6 pt-7 pb-4">
            {step === "level" && (
              <>
                <label htmlFor="level" className="font-title text-[26px] leading-[1.24] font-bold">
                  Gaano kasakit?
                </label>
                <p className="mt-4 text-[18px]">
                  <output htmlFor="level" className="font-title text-[44px] leading-none font-bold">
                    {level}
                  </output>{" "}
                  sa 10
                </p>
                <input id="level" type="range" min={0} max={10} value={level} onChange={(event) => setLevel(Number(event.target.value))} className="mt-2 h-12 w-full accent-press" />
                <div className="mb-5 flex justify-between text-[15px] text-quiet">
                  <span>Hindi masakit</span>
                  <span>Sobrang sakit</span>
                </div>
                <button type="button" className="btn-main mt-auto" onClick={() => (needsHelpNow({ area, level }) ? urgent() : setStep("since"))}>
                  Sunod
                </button>
              </>
            )}
            {step === "since" && (
              <>
                <h1 className="text-[26px] leading-[1.24]">Kailan nagsimula?</h1>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  {SINCE.map((one) => (
                    <button
                      key={one.since}
                      type="button"
                      className="btn-soft min-h-14 rounded-[28px]"
                      onClick={() => {
                        setSince(one.since);
                        setStep("signs");
                      }}
                    >
                      {one.name}
                    </button>
                  ))}
                </div>
              </>
            )}
            {step === "signs" && (
              <>
                <h1 className="text-[24px] leading-[1.24]">May ganito ka rin ba ngayon?</h1>
                <div className="mt-4 flex flex-col gap-2">
                  {SIGNS.map((sign) => (
                    <button key={sign} type="button" className="btn-soft w-full" onClick={() => void save(true)}>
                      {sign}
                    </button>
                  ))}
                </div>
                {lost && (
                  <p role="status" className="mt-3">
                    Hindi ko pa naisulat. Pakisubukan ulit.
                  </p>
                )}
                <button type="button" className="btn-main mt-4" disabled={busy} onClick={() => void save(false)}>
                  Wala, isulat para kay Doc
                </button>
              </>
            )}
            {step === "urgent" && (
              <>
                <h1 className="text-[26px] leading-[1.24]">Kailangan mo ng tulong ngayon.</h1>
                <p className="mt-2.5 mb-5 text-[18px]">
                  {area === "chest" ? "Kapag dibdib ang masakit, huwag nang hintayin si Doc." : "Sa ganitong pakiramdam, huwag nang hintayin si Doc."}
                </p>
                <button type="button" className="btn-main mt-auto gap-2.5 bg-danger hover:bg-danger" onClick={openHelp}>
                  <Icon name="phone" size={22} /> Humingi ng tulong
                </button>
              </>
            )}
            {step === "saved" && (
              <>
                <div className="flex items-center gap-3.5">
                  <Tick />
                  <h1 className="text-[26px] leading-[1.24]">Nakasulat na.</h1>
                </div>
                <p className="mt-3 mb-5 text-[18px]">Kapag lumakas ang sakit, pindutin agad ang Tulong.</p>
                <Link href={home} className="btn-main mt-auto">
                  Okay
                </Link>
              </>
            )}
            <DemoLabel className="mt-3 text-center" />
          </div>
        </section>
      )}
    </main>
  );
}

function Mark({ spot: { x, y, size } }: { spot: (typeof SPOTS)[number] }) {
  return (
    <span
      aria-hidden="true"
      className="absolute rounded-full bg-danger/75"
      style={{ width: size, height: size, left: `calc(50% + ${x - size / 2}px)`, top: y - size / 2 }}
    />
  );
}
