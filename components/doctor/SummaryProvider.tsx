"use client";

import { createContext, useContext, useRef, useState } from "react";
import type { DoctorView } from "@/lib/types";
import { useName } from "../NameProvider";
import { SummaryScreen } from "./DoctorSummary";

const OpenSummary = createContext<(() => void) | null>(null);

/**
 * Lets the doctor open Mika's 14 days at any point of the consult. It opens over the page,
 * so closing it brings back the same step and anything she was typing.
 */
export function SummaryProvider({ view, children }: { view: DoctorView; children: React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  // Only what Mika agreed to share, and not when she chose to go without Doc Buddy. After approval the page has its own link.
  const offer = view.shared !== null && view.stage !== "approved" && !(view.stage === "agree" && view.patientAgreed === false);

  function show() {
    setOpen(true);
    box.current?.showModal();
  }

  return (
    <>
      <OpenSummary value={offer ? show : null}>{children}</OpenSummary>
      <dialog ref={box} aria-label={`${view.name}’s last 14 days`} onClose={() => setOpen(false)} className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-page text-ink">
        {open && (
          <SummaryScreen
            view={view}
            corner={
              <button type="button" className="btn-main" onClick={() => box.current?.close()}>
                {view.openQuestion ? `${view.name} has a question. Go back` : "Back to the consult"}
              </button>
            }
          />
        )}
      </dialog>
    </>
  );
}

/** At the top of every consult page. */
export function SummaryButton() {
  const show = useContext(OpenSummary);
  const name = useName();
  return (
    show && (
      <button type="button" className="btn-soft bg-white" onClick={show}>
        {`${name}’s last 14 days`}
      </button>
    )
  );
}
