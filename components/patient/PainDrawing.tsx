"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { SIGNS, SINCE, needsHelpNow } from "@/lib/pain";
import type { Pain } from "@/lib/types";
import { BodyFigure, SPOTS } from "../BodyFigure";
import { DemoLabel } from "../DemoLabel";
import { HelpButton, useHelp } from "../help/HelpProvider";
import { Icon, Tick } from "../icons";
import { AREA_NAMES, SIGN_NAMES, SINCE_NAMES } from "./painNames";
import { PatientGone } from "./PatientGone";

type Area = Pain["area"];

/** The name buttons beside the drawing. */
const LABELS: [Area, string][] = [
  ["head", "left-2 top-[50px]"],
  ["arm", "left-2 top-[164px]"],
  ["back", "left-2 top-[296px]"],
  ["chest", "right-2 top-[136px]"],
  ["belly", "right-2 top-[284px]"],
  ["leg", "right-2 top-[344px]"],
];

type Report = Omit<Pain, "at" | "urgent">;
type Step = "where" | "level" | "since" | "signs" | "saved" | "urgent";
const BACK: Partial<Record<Step, Step>> = { level: "where", since: "level", signs: "since", urgent: "where" };

/** Mia marks where it hurts on Doc Buddy, then answers three short questions. */
export function PainDrawing({ patientKey }: { patientKey: string }) {
  const router = useRouter();
  const openHelp = useHelp();
  const [step, setStep] = useState<Step>("where");
  const [area, setArea] = useState<Area>("whole");
  const [level, setLevel] = useState(3);
  const [since, setSince] = useState<NonNullable<Pain["since"]>>("now");
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  /** The urgent note, and whether the server has it. */
  const [note, setNote] = useState<{ pain: Report; state: "saving" | "saved" | "lost" } | null>(null);
  const [gone, setGone] = useState(false);
  const home = `/p/${patientKey}/today`;

  const send = (pain: Report) =>
    fetch(`/api/p/${patientKey}/pain`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pain),
      // Still sent if she leaves the page to call.
      keepalive: true,
    });

  /** Help now opens first and waits for nothing. Saving the note comes after. */
  function urgent(pain: Report) {
    setStep("urgent");
    openHelp("body");
    void keep(pain);
  }

  async function keep(pain: Report) {
    setNote({ pain, state: "saving" });
    const saved = await send(pain).then(
      (answer) => answer.ok,
      () => false,
    );
    setNote({ pain, state: saved ? "saved" : "lost" });
  }

  function choose(picked: Area) {
    setArea(picked);
    setLost(false);
    // The same rules run on the server. Running them here too means Help now needs no connection.
    const start: Report = { area: picked, level: null, since: null, sign: null };
    if (needsHelpNow(start)) urgent(start);
    else setStep("level");
  }

  function next() {
    const soFar: Report = { area, level, since: null, sign: null };
    if (needsHelpNow(soFar)) urgent(soFar);
    else setStep("since");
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

  async function save(sign: Report["sign"]) {
    const pain: Report = { area, level, since, sign };
    if (needsHelpNow(pain)) return urgent(pain);
    setBusy(true);
    setLost(false);
    try {
      const answer = await send(pain);
      if (answer.status === 404) return setGone(true);
      if (answer.status === 403) return router.replace(`/p/${patientKey}`);
      if (!answer.ok) throw new Error();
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
          <BodyFigure area={first ? null : area} feeling={step === "saved" ? "happy" : first ? "welcome" : "listen"} />
        </div>
        {first &&
          LABELS.map(([place, look]) => (
            <button key={place} type="button" onClick={() => choose(place)} className={`btn-soft absolute w-[72px] bg-white px-0 text-[15px] ${look}`}>
              {AREA_NAMES[place]}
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
                <button type="button" className="btn-main mt-auto" onClick={next}>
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
                      key={one}
                      type="button"
                      className="btn-soft min-h-14 rounded-[28px]"
                      onClick={() => {
                        setSince(one);
                        setStep("signs");
                      }}
                    >
                      {SINCE_NAMES[one]}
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
                    <button key={sign} type="button" className="btn-soft w-full" onClick={() => void save(sign)}>
                      {SIGN_NAMES[sign]}
                    </button>
                  ))}
                </div>
                {lost && (
                  <p role="status" className="mt-3">
                    Hindi ko pa naisulat. Pakisubukan ulit.
                  </p>
                )}
                <button type="button" className="btn-main mt-4" disabled={busy} onClick={() => void save(null)}>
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
                <button type="button" className="btn-main mt-auto gap-2.5 bg-danger hover:bg-danger" onClick={() => openHelp("body")}>
                  <Icon name="phone" size={22} /> Humingi ng tulong
                </button>
                {note?.state === "saved" && (
                  <>
                    <p className="mt-4">Naisulat ko na ito para kay Doc. Makikita niya lang ito kapag ibinahagi mo. Huwag mong hintayin ang sagot niya.</p>
                    <Link href={`/p/${patientKey}/share`} className="btn-text mt-1">
                      Ibahagi kay Doc
                    </Link>
                  </>
                )}
                {note?.state === "lost" && (
                  <>
                    <p className="mt-4">Hindi ko ito naisulat para kay Doc. Unahin mo ang tulong ngayon.</p>
                    <button type="button" className="btn-text mt-1" onClick={() => void keep(note.pain)}>
                      Subukang isulat ulit
                    </button>
                  </>
                )}
              </>
            )}
            {step === "saved" && (
              <>
                <div className="flex items-center gap-3.5">
                  <Tick />
                  <h1 className="text-[26px] leading-[1.24]">Nakasulat na.</h1>
                </div>
                <p className="mt-3 mb-5 text-[18px]">Makikita ito ni Doc kapag ibinahagi mo. Kapag lumakas ang sakit, pindutin agad ang Tulong.</p>
                <Link href={home} className="btn-main mt-auto">
                  Okay
                </Link>
                <Link href={`/p/${patientKey}/share`} className="btn-text mt-1">
                  Ibahagi kay Doc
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
