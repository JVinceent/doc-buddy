"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { type Side, turnOf } from "@/lib/turn";
import type { DoctorView } from "@/lib/types";
import { SAMPLE_NAME } from "@/lib/words";
import { type DemoKeys, readKeys, watchKeys } from "./demoKeys";
import { markSeen, useSeen } from "./seen";
import { StartDemo } from "./StartDemo";
import { type Tip, Tour } from "./Tour";
import { useLive } from "./useLive";

/** The consult, from the first question until approval. Laptop: both sides next to each other. Phone: one side at a time, with a switch on top. */
export function DemoView() {
  const saved = useSyncExternalStore(watchKeys, readKeys, () => undefined);
  if (saved === undefined) return null;
  if (saved === null) {
    return (
      <div className="mx-auto mt-10 max-w-[420px] rounded-[28px] bg-white p-6">
        <h1 className="text-[26px] leading-tight">Let’s start.</h1>
        <p className="mt-2 mb-6 text-[18px]">I’ll set up a new consult between Mika and Dra. Cruz.</p>
        <StartDemo />
      </div>
    );
  }
  // A new demo starts fresh, on Mika's side unless the doctor logged in.
  return <BothSides key={saved} keys={JSON.parse(saved) as DemoKeys} />;
}

function BothSides({ keys }: { keys: DemoKeys }) {
  const as = useSearchParams().get("as");
  const [picked, setSide] = useState<Side>(as === "doctor" ? "doctor" : "mia");
  const small = useSyncExternalStore(watchWidth, isSmall, () => false);
  const mia = `/p/${keys.patientKey}`;
  const doctor = `/d/${keys.doctorKey}`;
  const { view } = useLive<DoctorView | typeof NOTHING_YET>(`/api/d/${keys.doctorKey}`, NOTHING_YET);
  const { stage, name } = view;
  const router = useRouter();
  const wasOpen = useRef(false);
  const seen = useSeen("devices");
  const [tip, setTip] = useState(0);
  const touring = !seen && stage === "agree";
  // On a phone, the side being explained is the one on the screen.
  const side: Side = touring ? (tip === 0 ? "mia" : "doctor") : picked;

  // The consult ends here. Mika goes back to her Today, after a moment to see that the plan was approved.
  // When the doctor logged in, her page stays, with a button back to her own Home.
  useEffect(() => {
    if (!stage || as === "doctor") return;
    if (stage !== "approved") {
      wasOpen.current = true;
      return;
    }
    const timer = setTimeout(
      () => {
        // Drops any page that was loaded early with the plan before this one.
        router.refresh();
        router.replace(`${mia}/today`);
      },
      wasOpen.current ? 2500 : 0,
    );
    return () => clearTimeout(timer);
  }, [stage, as, mia, router]);

  // On a phone the side out of sight is only hidden, so it keeps its place and anything typed.
  const place = (own: Side) => `max-lg:absolute max-lg:inset-0 ${side === own ? "" : "max-lg:invisible"}`;

  return (
    <div className="max-lg:fixed max-lg:inset-x-0 max-lg:top-0 max-lg:z-10 max-lg:flex max-lg:h-dvh max-lg:flex-col max-lg:bg-page lg:mt-4">
      {small && stage && stage !== "approved" && <Switch names={namesOf(name)} turn={turnOf(view)} side={side} pick={setSide} alone={side === "mia" ? mia : doctor} />}
      <div className="relative min-h-0 flex-1 lg:flex lg:gap-6">
        <section aria-label={`${name}’s phone`} className={`lg:w-[376px] lg:flex-none ${place("mia")}`}>
          <SideTitle name={name} href={mia} />
          <div data-tip="mia" className="max-lg:h-full lg:rounded-[36px] lg:bg-ink lg:p-2">
            <iframe src={mia} title={`${name}’s phone`} allow="microphone" className="block h-full w-full bg-pale lg:h-[740px] lg:w-[360px] lg:rounded-[28px]" />
          </div>
        </section>
        <section aria-label="Dra. Cruz's page" className={`min-w-0 lg:flex-1 ${place("doctor")}`}>
          <SideTitle name="Dra. Cruz" href={doctor} />
          <iframe data-tip="doctor" src={doctor} title="Dra. Cruz's page" className="block h-full w-full bg-white lg:h-[756px] lg:rounded-[28px]" />
        </section>
      </div>
      {touring && <Tour tips={devices(name, small)} moved={setTip} close={() => markSeen("devices")} />}
    </div>
  );
}

/** Whose device is whose, before the consult starts. The doctor's page explains the simulated words itself, once they are there. */
const devices = (name: string, small: boolean): Tip[] => [
  {
    at: "mia",
    says: `This is ${name}’s phone.`,
    more: name === SAMPLE_NAME ? "She’s 20, and too shy to say when she doesn’t understand. Here, you answer as Mika." : "Here, you answer as the patient.",
    room: small ? [4, 4, 4] : [8, 8, 8],
  },
  {
    at: "doctor",
    says: "This is Dra. Cruz’s device.",
    more: `She keeps it open beside her video call with ${name}. Here, you tap as the doctor.${small ? " You can switch devices up here." : ""}`,
    room: small ? [4, 4, 4] : [8, 8, 8],
  },
];

const WIDE = "(min-width: 64rem)";
const isSmall = () => !matchMedia(WIDE).matches;
function watchWidth(tell: () => void) {
  const width = matchMedia(WIDE);
  width.addEventListener("change", tell);
  return () => width.removeEventListener("change", tell);
}

const namesOf = (name: string): Record<Side, string> => ({ mia: name, doctor: "Dra. Cruz" });
const NOTHING_YET: { stage?: undefined; name: string; nextInMs: null } = { name: SAMPLE_NAME, nextInMs: null };

/** Two buttons, and a dot on the side the story is waiting for. */
function Switch({ names, turn, side, pick, alone }: { names: Record<Side, string>; turn: Side | null; side: Side; pick: (side: Side) => void; alone: string }) {
  return (
    <div className="flex-none bg-white px-3 pt-2">
      <div role="group" aria-label="Whose side are you on?" className="flex gap-1 rounded-[26px] bg-page p-1">
        {(["mia", "doctor"] as const).map((one) => {
          const called = turn === one && side !== one;
          return (
            <button
              key={one}
              data-tip={one}
              type="button"
              aria-pressed={side === one}
              onClick={() => pick(one)}
              className={`flex min-h-12 flex-1 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-[24px] font-title text-[14px] font-bold whitespace-nowrap ${side === one ? "bg-press text-white" : "text-press-dark"}`}
            >
              {called && <span aria-hidden="true" className="size-2.5 flex-none rounded-full bg-done" />}
              {called ? `${names[one]}’s turn` : names[one]}
            </button>
          );
        })}
      </div>
      <p role="status" className="sr-only">
        {turn && turn !== side ? `${names[turn]}’s turn` : ""}
      </p>
      <div className="flex items-center justify-between gap-2">
        <a href={alone} target="_blank" rel="noopener" className="btn-text min-h-11! text-[14px]!">
          Open by itself
        </a>
        <StartDemo label="Start over" className="btn-text min-h-11! text-[14px]!" />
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
