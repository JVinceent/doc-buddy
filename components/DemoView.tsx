"use client";

import { useState, useSyncExternalStore } from "react";
import { type Side, turnOf } from "@/lib/turn";
import type { DoctorView } from "@/lib/types";
import { DemoLabel } from "./DemoLabel";
import { type DemoKeys, readKeys, watchKeys } from "./demoKeys";
import { StartDemo } from "./StartDemo";
import { useLive } from "./useLive";

/** Laptop: both sides next to each other. Phone: one side at a time, with a switch on top. */
export function DemoView() {
  const saved = useSyncExternalStore(watchKeys, readKeys, () => undefined);
  if (saved === undefined) return null;
  if (saved === null) {
    return (
      <div className="mx-auto mt-10 max-w-[420px] rounded-[28px] bg-white p-6">
        <h1 className="text-[26px] leading-tight">Simulan natin ang demo.</h1>
        <p className="mt-2 mb-6 text-[18px]">Gagawa ako ng bagong tawag nina Mia at Dra. Cruz.</p>
        <StartDemo />
      </div>
    );
  }
  // A new demo starts fresh, on Mia's side.
  return <BothSides key={saved} keys={JSON.parse(saved) as DemoKeys} />;
}

function BothSides({ keys }: { keys: DemoKeys }) {
  const [side, setSide] = useState<Side>("mia");
  const small = useSyncExternalStore(watchWidth, isSmall, () => false);
  const mia = `/p/${keys.patientKey}`;
  const doctor = `/d/${keys.doctorKey}`;
  // On a phone the side out of sight is only hidden, so it keeps its place and anything typed.
  const place = (own: Side) => `max-lg:absolute max-lg:inset-0 ${side === own ? "" : "max-lg:invisible"}`;

  return (
    <div className="max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:z-10 max-lg:flex max-lg:h-dvh max-lg:flex-col max-lg:bg-page lg:mt-4">
      {small && <Switch doctorKey={keys.doctorKey} side={side} pick={setSide} alone={side === "mia" ? mia : doctor} />}
      <div className="relative min-h-0 flex-1 lg:flex lg:gap-6">
        <section aria-label="Mia's phone" className={`lg:w-[376px] lg:flex-none ${place("mia")}`}>
          <SideTitle name="Mia" href={mia} />
          <div className="max-lg:h-full lg:rounded-[36px] lg:bg-ink lg:p-2">
            <iframe src={mia} title="Mia's phone" allow="microphone" className="block h-full w-full bg-pale lg:h-[740px] lg:w-[360px] lg:rounded-[28px]" />
          </div>
        </section>
        <section aria-label="Dra. Cruz's page" className={`min-w-0 lg:flex-1 ${place("doctor")}`}>
          <SideTitle name="Dra. Cruz" href={doctor} />
          <iframe src={doctor} title="Dra. Cruz's page" className="block h-full w-full bg-white lg:h-[756px] lg:rounded-[28px]" />
        </section>
      </div>
    </div>
  );
}

const WIDE = "(min-width: 64rem)";
const isSmall = () => !matchMedia(WIDE).matches;
function watchWidth(tell: () => void) {
  const width = matchMedia(WIDE);
  width.addEventListener("change", tell);
  return () => width.removeEventListener("change", tell);
}

const NAMES: Record<Side, string> = { mia: "Mia", doctor: "Dra. Cruz" };
const NOTHING_YET: { stage?: undefined; nextInMs: null } = { nextInMs: null };

/** Two buttons, and a dot on the side the story is waiting for. */
function Switch({ doctorKey, side, pick, alone }: { doctorKey: string; side: Side; pick: (side: Side) => void; alone: string }) {
  const { view } = useLive<DoctorView | typeof NOTHING_YET>(`/api/d/${doctorKey}`, NOTHING_YET);
  const turn = view.stage ? turnOf(view) : null;
  return (
    <div className="flex-none bg-white px-3 pt-2">
      <div role="group" aria-label="Sino ka sa demo?" className="flex gap-1 rounded-[26px] bg-page p-1">
        {(["mia", "doctor"] as const).map((one) => {
          const called = turn === one && side !== one;
          return (
            <button
              key={one}
              type="button"
              aria-pressed={side === one}
              onClick={() => pick(one)}
              className={`flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-[24px] font-title text-[14px] font-bold whitespace-nowrap ${side === one ? "bg-press text-white" : "text-press-dark"}`}
            >
              {called && <span aria-hidden="true" className="size-2.5 flex-none rounded-full bg-done" />}
              {called ? `Si ${NAMES[one]} naman` : NAMES[one]}
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {turn && turn !== side ? `Si ${NAMES[turn]} naman` : ""}
      </p>
      <div className="flex items-center justify-between gap-2">
        <DemoLabel className="text-[12px]! max-[340px]:hidden" />
        <div className="flex gap-1">
          <a href={alone} target="_blank" rel="noopener" className="btn-text text-[13px]!">
            Buksan mag-isa
          </a>
          <StartDemo label="Ulitin" className="btn-text text-[13px]!" />
        </div>
      </div>
    </div>
  );
}

function SideTitle({ name, href }: { name: string; href: string }) {
  return (
    <div className="flex items-center justify-between max-lg:hidden">
      <h2 className="text-[18px]">{name}</h2>
      <a href={href} target="_blank" rel="noopener" className="btn-text">
        Open in its own window
      </a>
    </div>
  );
}
