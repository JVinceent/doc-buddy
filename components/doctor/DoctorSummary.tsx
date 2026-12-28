"use client";

import Link from "next/link";
import { useState } from "react";
import type { DoctorView, Pain } from "@/lib/types";
import { named } from "@/lib/words";
import { BodyFigure } from "../BodyFigure";
import { Face } from "../Face";
import { withAge } from "../NameProvider";
import { useLive } from "../useLive";
import { DoctorGone } from "./DoctorGone";
import { DoctorScreen } from "./DoctorScreen";
import { fortnight, headline, worthAsking } from "./fortnight";
import { FortnightChart } from "./FortnightChart";
import { AREA_NAMES, SIGN_NAMES, SINCE_NAMES } from "./labels";

const when = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });

/** One page of what Mika agreed to share. The heading and the questions come from fixed rules, not from an AI. */
export function DoctorSummary({ doctorKey, first, fromHome }: { doctorKey: string; first: DoctorView; fromHome: boolean }) {
  const { view, link } = useLive<DoctorView>(`/api/d/${doctorKey}`, first);
  if (link === "gone") return <DoctorGone />;
  return (
    <SummaryScreen view={view}>
      <Link href={`/d/${doctorKey}${fromHome ? "/home" : ""}`} className="btn-text mt-2 -ml-2">
        {fromHome ? "Back to Home" : "Back"}
      </Link>
    </SummaryScreen>
  );
}

/** The summary itself, on its own page or over the consult. `corner` takes the place of the visit's time at the top right. */
export function SummaryScreen({ view, corner, children }: { view: DoctorView; corner?: React.ReactNode; children?: React.ReactNode }) {
  const [pointed, setPointed] = useState<string | null>(null);
  const { shared, saved, name } = view;
  const urgent = shared?.pains?.filter((pain) => pain.urgent) ?? [];
  const others = shared?.pains?.filter((pain) => !pain.urgent) ?? [];
  const days = shared && (shared.doses || shared.moods || shared.sleeps) ? fortnight(shared) : [];
  const asks = worthAsking(days, shared, saved, name);

  return (
    <DoctorScreen
      title={shared ? named(headline(days, shared), name) : `${name} has not shared any notes yet.`}
      about={corner ?? (shared ? `${withAge(name)}. ${shared.story ? "Today at 4:00 PM" : `Shared ${when.format(shared.at)}`}` : undefined)}
      lead={days.length ? (pointed ?? "The 14 days since the last visit") : undefined}
      sampleMode={view.sampleMode}
    >
      {urgent.length > 0 && <Pains title="Urgent" note={`Help now opened for ${name} when she noted this: 911 and the nearest ER first.`} pains={urgent} />}
      {shared && days.length > 0 && <FortnightChart days={days} shared={shared} look={setPointed} />}
      {others.length > 0 && <Pains title="Where it hurt" pains={others} />}

      {asks.length > 0 && (
        <section className="mt-8 flex flex-wrap items-start gap-x-6 gap-y-5">
          <Face className="size-[72px]" />
          <div className="flex-[1_1_300px]">
            <h2 className="text-[21px] leading-[1.3]">Worth asking {name}</h2>
            <ul className="mt-2.5 grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-x-8 gap-y-3">
              {asks.map((text, i) => (
                <li key={i} className="wrap-anywhere">
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <p className="mt-8 text-[15px] text-quiet">
        From {name}’s own answers, shared with permission. This is not a diagnosis.
      </p>
      {children}
    </DoctorScreen>
  );
}

function Pains({ title, note, pains }: { title: string; note?: string; pains: Pain[] }) {
  return (
    <section className="card my-4" aria-label={title}>
      <h2 className={note ? "w-fit rounded-full bg-danger px-4 py-1 text-[18px] text-white" : "text-[21px]"}>{title}</h2>
      {note && <p className="mt-2">{note}</p>}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pains.map((pain, i) => (
          <li key={i} className="flex items-center gap-4">
            <div className="relative h-[191px] w-[136px] flex-none overflow-hidden rounded-[20px] bg-pale">
              <div className="absolute top-0 left-0 h-[381px] w-[272px] origin-top-left scale-50">
                <BodyFigure still area={pain.area} />
              </div>
            </div>
            <div>
              <p className="font-title text-[18px] font-bold">
                {AREA_NAMES[pain.area]}
                {pain.level !== null && `, ${pain.level} of 10`}
              </p>
              {pain.sign && <p className="font-semibold">{SIGN_NAMES[pain.sign]}</p>}
              {pain.since && <p>Started {SINCE_NAMES[pain.since]}</p>}
              <p className="text-[16px] text-quiet">Noted {when.format(pain.at)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
