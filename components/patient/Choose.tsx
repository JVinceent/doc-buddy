"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { type DemoKeys, readKeys } from "../demoKeys";
import { Face } from "../Face";
import { Go } from "../Go";
import { HelpButton } from "../help/HelpProvider";
import { Icon } from "../icons";
import { Mascot } from "../mascot/Mascot";
import { PatientGone } from "./PatientGone";
import { PatientNav } from "./PatientNav";

const CHOICE = "flex min-h-[84px] w-full cursor-pointer touch-manipulation items-center gap-4 rounded-[28px] px-5 py-3 text-left leading-[1.35] disabled:opacity-60";

/** The Doc Buddy tab: ask Doc Buddy about the plan, or start a consult with the doctor. */
export function Choose({ patientKey }: { patientKey: string }) {
  const router = useRouter();
  const [state, setState] = useState<"ready" | "busy" | "retry" | "gone">("ready");

  /** `far` means the doctor is on another device, so the code for her comes first. */
  async function consult(far = false) {
    setState("busy");
    try {
      const answer = await fetch(`/api/p/${patientKey}${far ? "/link" : ""}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "start" }),
      });
      if (answer.status === 404) return setState("gone");
      if (!answer.ok) throw new Error();
      if (far) return router.push(`/p/${patientKey}/link`);
      // The tab that started the demo holds both keys, so it can show both sides.
      const keys = JSON.parse(readKeys() ?? "null") as DemoKeys | null;
      router.push(keys?.patientKey === patientKey ? "/demo" : `/p/${patientKey}`);
    } catch {
      setState("retry");
    }
  }

  if (state === "gone") return <PatientGone />;
  return (
    <div className="paint flex min-h-svh flex-col overflow-hidden">
      <main className="flex flex-1 flex-col">
        <div className="relative mx-auto flex min-h-[170px] w-full max-w-[480px] flex-1 flex-col">
          <Mascot viewBox="410 -83 1248 1280" className="pointer-events-none absolute inset-0" />
          <header className="relative flex justify-end px-5 pt-5">
            <HelpButton />
          </header>
        </div>
        <section className="relative rounded-t-[32px] bg-white">
          <div className="mx-auto flex w-full max-w-[480px] flex-col gap-3 px-6 pt-8 pb-5 short:pt-5 short:pb-3">
            <h1 className="mb-2 text-[26px] leading-[1.24] tracking-[-0.01em]">Who do you want to talk to?</h1>
            <Go href={`/p/${patientKey}/chat`} className={`${CHOICE} bg-press text-white`}>
              <Face className="size-12" />
              <Words title="Doc Buddy" note="Ask about your plan" />
            </Go>
            <button type="button" className={`${CHOICE} bg-pale text-press-dark`} disabled={state === "busy"} onClick={() => consult()}>
              <span className="flex size-12 flex-none items-center justify-center rounded-full bg-white">
                <Icon name="user" size={26} />
              </span>
              <Words title="Your doctor" note="Online consult with Dra. Cruz" />
            </button>
            <button type="button" className="btn-text self-center" disabled={state === "busy"} onClick={() => consult(true)}>
              My doctor is on another device
            </button>
            {state === "retry" && (
              <p role="status" className="text-[16px]">
                I couldn’t open it. Please try again.
              </p>
            )}
          </div>
        </section>
      </main>
      <PatientNav patientKey={patientKey} on="chat" />
    </div>
  );
}

const Words = ({ title, note }: { title: string; note: string }) => (
  <span>
    <strong className="block font-title text-[20px]">{title}</strong>
    <span className="block text-[16px]">{note}</span>
  </span>
);
