"use client";

import { useState } from "react";
import type { Approved } from "@/lib/types";
import { firstSentence } from "@/lib/words";
import { Face } from "../Face";
import { HelpButton } from "../help/HelpProvider";
import { Icon } from "../icons";
import { SampleMode } from "../SampleMode";
import { PatientNav } from "./PatientNav";
import { useReader } from "./useReader";

const when = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });
const HELP_TITLE = "Kailan ako hihingi ng tulong?";

/** What the doctor approved, word for word. */
export function MyPlan({ patientKey, approved, sampleMode }: { patientKey: string; approved: Approved; sampleMode: boolean }) {
  const { plan, asked, by, at } = approved;
  const [open, setOpen] = useState(false);
  const { playing, note, read, stop } = useReader();
  const [how, more] = firstSentence(plan.medicine);

  return (
    <div className="paint flex min-h-svh flex-col">
      <main className="mx-auto w-full max-w-[480px] flex-1">
        <header className="flex items-center justify-between gap-3 pt-5 pr-5 pl-6">
          <h1 className="text-[26px] whitespace-nowrap max-[380px]:text-[24px] leading-[1.24] tracking-[-0.01em]">Ang plano mo</h1>
          <HelpButton />
        </header>

        <div className="mx-4 mt-6 mb-5 flex flex-col gap-3">
          <Card title="Gamot">
            <p className="mt-1.5">{how}</p>
            {more && <p className="mt-3 font-bold">{more}</p>}
            <div className="mt-5 flex items-center gap-3">
              <Face className="size-12" />
              <button
                type="button"
                aria-pressed={playing}
                onClick={() => (playing ? stop() : read(["Gamot.", plan.medicine, `Balik kay ${by}.`, plan.visit, HELP_TITLE, plan.help]))}
                className="btn-soft gap-2 px-[18px] text-[15px]"
              >
                <Icon name={playing ? "pause" : "play"} size={18} />
                {playing ? "Binabasa ko na…" : "Basahin mo sa akin"}
              </button>
            </div>
            {note && (
              <p role="status" className="mt-3 text-[16px]">
                {note}
              </p>
            )}
          </Card>

          <Card title={`Balik kay ${by}`}>
            <p className="mt-1.5">{plan.visit}</p>
          </Card>

          <section className="rounded-[28px] bg-white">
            <h2>
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="flex min-h-[72px] w-full cursor-pointer items-center justify-between gap-3 px-6 text-left font-title text-[17px] font-bold text-press"
              >
                {HELP_TITLE}
                <span className={open ? "rotate-180" : ""}>
                  <Icon name="down" />
                </span>
              </button>
            </h2>
            {open && <p className="px-6 pb-6 text-[18px] wrap-anywhere">{plan.help}</p>}
          </section>

          {asked.length > 0 && (
            <Card title="Mga tanong mo kay Doc">
              <ul className="mt-3 flex flex-col gap-4">
                {asked.map((item, i) => (
                  <li key={i}>
                    <p className="text-quiet">“{item.question}”</p>
                    <p>
                      <strong>{by}:</strong> {item.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <p className="mx-6 mt-1 text-[15px] text-quiet">
            Inaprubahan ni {by}, {when.format(at)}
          </p>
          <SampleMode on={sampleMode} className="mx-6 -mt-2" />
        </div>
      </main>
      <div className="sticky bottom-0 z-10">
        <PatientNav patientKey={patientKey} on="plan" />
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[28px] bg-white p-6 text-[18px] wrap-anywhere">
      <h2 className="text-[21px] leading-[1.3]">{title}</h2>
      {children}
    </section>
  );
}
