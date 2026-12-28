"use client";

import { useId } from "react";
import { Brand } from "../Brand";
import { LookButtons } from "../LookButtons";
import { useName, withAge } from "../NameProvider";
import { SampleMode } from "../SampleMode";
import { Steps } from "../Steps";
import { SummaryButton } from "./SummaryProvider";

type Props = {
  title: string;
  /** Top right: who this is about, or a button. */
  about?: React.ReactNode;
  /** One quiet line under the title. */
  lead?: string;
  sampleMode?: boolean;
  /** During a consult: which of the three steps this is, counted from 0. */
  step?: number;
  children: React.ReactNode;
};

const About = () => `Consult with ${withAge(useName())}`;

export function DoctorScreen({ title, about = <About />, lead, sampleMode, step, children }: Props) {
  const look = useId();
  return (
    <main lang="en" className="desk min-h-svh px-[clamp(20px,4vw,48px)] pt-8 pb-12">
      <div className="mx-auto max-w-[960px]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Brand large />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <SampleMode on={sampleMode} />
            <div className="text-quiet">{about}</div>
            <SummaryButton />
          </div>
        </header>
        {step !== undefined && (
          <div className="mt-9">
            <Steps side="doctor" now={step} />
          </div>
        )}
        <h1 className={`${lead ? "mt-10 mb-2.5" : step !== undefined ? "mt-9 mb-7" : "mt-14 mb-7"} text-[clamp(26px,3.4vw,36px)] leading-[1.2] tracking-[-0.015em]`} aria-live="polite">
          {title}
        </h1>
        {lead && (
          <p aria-live="polite" className="mb-6 min-h-[27px] text-[18px] text-quiet">
            {lead}
          </p>
        )}
        {children}
        <footer className="mt-14 flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          <p id={look} className="text-[15px] text-quiet">
            Light or dark mode
          </p>
          <LookButtons labelledBy={look} className="w-[260px] bg-white" />
        </footer>
      </div>
    </main>
  );
}
