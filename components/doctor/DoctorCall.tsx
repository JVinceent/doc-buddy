"use client";

import type { CallView, DoctorView } from "@/lib/types";
import { useName } from "../NameProvider";
import { Face } from "../Face";
import { markSeen, useSeen } from "../seen";
import { Tour } from "../Tour";
import type { Live } from "../useLive";
import { DoctorScreen } from "./DoctorScreen";
import { Reply } from "./Reply";
import { AnsweredQuestions, SavedQuestions } from "./SavedQuestions";

type Act = Live<DoctorView>["act"];

const SIMULATED = [
  {
    at: "words",
    says: "Dra. Cruz’s words here are simulated.",
    more: "This is a sample conversation, so nobody is really speaking. Tap Next to see the next line.",
    room: [8, 8, 8],
  },
] as const;

/** Beside the doctor's own video call: what was just said, the one next thing to do, and what Doc Buddy wrote down. */
export function DoctorCall({ view, call, act }: { view: DoctorView; call: CallView; act: Act }) {
  const name = useName();
  const question = view.openQuestion;
  const seen = useSeen("words");
  if (question) {
    return (
      <DoctorScreen step={0} sampleMode={view.sampleMode} title={`${name} has a question.`}>
        <Reply key={question.id} question={question} act={act} />
      </DoctorScreen>
    );
  }

  return (
    <DoctorScreen
      step={0}
      sampleMode={view.sampleMode}
      title={view.paused ? `${name} has paused Doc Buddy.` : call.done ? `${name} said “Opo.” Let’s check.` : "Doc Buddy is taking notes."}
    >
      <div data-tip="words" aria-live="polite" className="card flex min-h-[208px] flex-col gap-5">
        <Words who="You" text={call.doctor} />
        {call.mia && <Words who={name} text={call.mia} />}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-5">
        <Face feeling="listen" className="size-24" />
        <p className="flex-[1_1_300px] text-[19px]">
          {view.paused
            ? `You can keep talking. She takes notes again when ${name} is ready.`
            : call.done
              ? "A yes doesn’t show what she understood. Doc Buddy can ask her to say it in her own words."
              : `Talk with ${name} as usual. Nothing reaches her until you approve it.`}
        </p>
        {call.done ? (
          <button type="button" className="btn-main" disabled={view.paused} onClick={() => act("wrapUp")}>
            Ask {name} to explain
          </button>
        ) : (
          <button type="button" className="btn-main min-w-[140px]" disabled={view.paused} onClick={() => act("next", { step: call.step })}>
            Next
          </button>
        )}
      </div>

      {call.notes.length > 0 && (
        <section className="mt-10 border-t border-rest pt-6">
          <h2 className="text-[21px]">Doc Buddy wrote down</h2>
          <ul aria-live="polite" className="mt-3 -ml-3 grid gap-x-4 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {call.notes.map(({ say, when }) => (
              <li key={say} className="light-up px-3 py-1.5 wrap-anywhere">
                <p className="font-title text-[18px] leading-[25px] font-bold">{say}</p>
                <p className="text-[16px] leading-[24px]">{when}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AnsweredQuestions answered={view.questions} />
      <SavedQuestions saved={view.saved} />
      {!seen && <Tour tips={SIMULATED} close={() => markSeen("words")} />}
    </DoctorScreen>
  );
}

const Words = ({ who, text }: { who: string; text: string }) => (
  <div className="wrap-anywhere">
    <p className="text-[16px] font-semibold text-quiet">{who}</p>
    <p className="mt-0.5 font-title text-[21px] leading-[1.4] font-bold">“{text}”</p>
  </div>
);
