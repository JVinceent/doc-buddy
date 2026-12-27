"use client";

import { useSyncExternalStore } from "react";
import { type DemoKeys, readKeys, watchKeys } from "./demoKeys";
import { StartDemo } from "./StartDemo";

/** Laptop: both sides next to each other. Phone: one button for each side. */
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

  const { patientKey, doctorKey } = JSON.parse(saved) as DemoKeys;
  const mia = `/p/${patientKey}`;
  const doctor = `/d/${doctorKey}`;

  return (
    <>
      <div className="mt-8 lg:hidden">
        <h1 className="text-[26px] leading-tight">Sino ka sa demo?</h1>
        <p className="mt-2 text-[18px]">Buksan ang dalawa, o ibigay ang isa sa kasama mo.</p>
        <div className="mt-6 flex flex-col gap-3">
          <a href={mia} target="_blank" rel="noopener" className="btn-main">
            Ako si Mia
          </a>
          <a href={doctor} target="_blank" rel="noopener" className="btn-soft min-h-14 rounded-[28px] bg-white">
            Ako si Dra. Cruz
          </a>
        </div>
      </div>

      {/* Hidden frames load nothing on a phone, because lazy frames wait until they are shown. */}
      <div className="mt-4 hidden gap-6 lg:flex">
        <section aria-label="Mia's phone" className="w-[376px] flex-none">
          <SideTitle name="Mia" href={mia} />
          <div className="rounded-[36px] bg-ink p-2">
            <iframe key={mia} src={mia} title="Mia's phone" loading="lazy" className="block h-[740px] w-[360px] rounded-[28px] bg-pale" />
          </div>
        </section>
        <section aria-label="Dra. Cruz's page" className="min-w-0 flex-1">
          <SideTitle name="Dra. Cruz" href={doctor} />
          <iframe key={doctor} src={doctor} title="Dra. Cruz's page" loading="lazy" className="block h-[756px] w-full rounded-[28px] bg-white" />
        </section>
      </div>
    </>
  );
}

function SideTitle({ name, href }: { name: string; href: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-[18px]">{name}</h2>
      <a href={href} target="_blank" rel="noopener" className="btn-text">
        Open in its own window
      </a>
    </div>
  );
}
