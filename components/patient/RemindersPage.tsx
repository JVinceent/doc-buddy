"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Reminders } from "@/lib/types";
import { firstSentence } from "@/lib/words";
import { Face } from "../Face";
import { PatientGone } from "./PatientGone";
import { SettingsScreen } from "./SettingsScreen";
import { Switch } from "./Switch";

/** What Today shows. The card at the top changes with the switches. */
export function RemindersPage({ patientKey, first, medicine }: { patientKey: string; first: Reminders; medicine: string }) {
  const router = useRouter();
  const [now, setNow] = useState(first);
  const [busy, setBusy] = useState(false);
  const [lost, setLost] = useState(false);
  const [gone, setGone] = useState(false);

  async function flip(which: keyof Reminders) {
    const before = now;
    const next = { ...now, [which]: !now[which] };
    setNow(next);
    setBusy(true);
    setLost(false);
    try {
      const answer = await fetch(`/api/p/${patientKey}/reminders`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
      if (answer.status === 404) return setGone(true);
      if (!answer.ok) throw new Error();
      router.refresh();
    } catch {
      setNow(before);
      setLost(true);
    } finally {
      setBusy(false);
    }
  }

  if (gone) return <PatientGone />;
  return (
    <SettingsScreen title="Mga paalala" back={`/p/${patientKey}/share`}>
      <section aria-label="Makikita sa Ngayon" className="flex items-center gap-4 rounded-[28px] bg-white px-6 py-5">
        <Face className="size-[52px]" />
        <div className="leading-[1.35]">
          <p className="text-[15px] text-quiet">Sa Ngayon</p>
          <p aria-live="polite" className="mt-0.5 text-[18px] font-semibold wrap-anywhere">
            {now.dose && !now.hide ? firstSentence(medicine)[0] : now.dose || now.mood ? "Hi Mika, may sandali ka ba?" : "Walang paalala"}
          </p>
        </div>
      </section>
      <ul className="rounded-[28px] bg-white px-6 py-2">
        <Switch name="Gamot" note="Araw-araw" on={now.dose} disabled={busy} flip={() => flip("dose")} />
        <Switch name="Kumusta" note="Mood at tulog" on={now.mood} disabled={busy} flip={() => flip("mood")} />
        <Switch name="Itago ang detalye ng gamot" on={now.hide} disabled={busy} flip={() => flip("hide")} />
      </ul>
      <p role="status" className="mx-6 mt-2 text-[16px]">
        {lost ? "Hindi ko pa nabago. Pakisubukan ulit." : "Dito lang sa page ang mga paalala. Hindi ako nagpapadala ng notification."}
      </p>
    </SettingsScreen>
  );
}
