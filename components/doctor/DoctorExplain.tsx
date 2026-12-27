"use client";

import { dangerIn } from "@/lib/safety";
import type { DoctorView } from "@/lib/types";
import type { Live } from "../useLive";
import { DangerNote } from "./DangerNote";
import { DoctorScreen } from "./DoctorScreen";
import { PART_NAMES } from "./labels";
import { Reply } from "./Reply";
import { AnsweredQuestions, SavedQuestions } from "./SavedQuestions";

/** While Mika explains the plan back. The doctor sees her words as they arrive. */
export function DoctorExplain({ view, act }: { view: DoctorView; act: Live<DoctorView>["act"] }) {
  const question = view.openQuestion;
  return (
    <DoctorScreen
      sampleMode={view.sampleMode}
      title={question ? "Mika has a question." : view.round > 1 ? "Doc Buddy is asking Mika once more." : "Mika is explaining the plan back."}
    >
      {question ? (
        <Reply key={question.id} question={question} act={act} />
      ) : (
        <p className="card text-[18px]">Please stay on the call. You will see the result here when Mika is done.</p>
      )}
      {view.review.length > 0 && (
        <section className="card mt-4" aria-live="polite">
          <h2 className="text-[21px]">What Mika has said so far</h2>
          <ul className="mt-3 flex flex-col gap-4 text-[18px]">
            {view.review.map((item) => (
              <li key={item.part} className="wrap-anywhere">
                <p className="text-[16px] text-quiet">{PART_NAMES[item.part]}</p>
                <p>“{item.answer}”</p>
                {item.danger && <DangerNote expected={item.part === "help" && dangerIn(item.answer) === "self"} />}
              </li>
            ))}
          </ul>
        </section>
      )}
      <AnsweredQuestions answered={view.answered} />
      <SavedQuestions saved={view.saved} />
    </DoctorScreen>
  );
}
