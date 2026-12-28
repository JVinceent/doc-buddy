import type { DoctorView } from "@/lib/types";
import { useName } from "../NameProvider";
import { DangerNote } from "./DangerNote";

export function SavedQuestions({ saved }: { saved: DoctorView["saved"] }) {
  if (!saved.length) return null;
  return (
    <section className="card mt-4">
      <h2 className="text-[21px]">Saved for later</h2>
      <ul className="mt-3 flex flex-col gap-3 text-[18px]">
        {saved.map((question, i) => (
          <li key={i} className="wrap-anywhere">
            “{question.text}”{question.danger && <DangerNote />}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AnsweredQuestions({ answered }: { answered: DoctorView["questions"] }) {
  const name = useName();
  if (!answered.length) return null;
  return (
    <section className="card mt-4">
      <h2 className="text-[21px]">Questions you answered</h2>
      <ul className="mt-3 flex flex-col gap-4 text-[18px]">
        {answered.map((item, i) => (
          <li key={i} className="wrap-anywhere">
            <p className="text-quiet">{name}: “{item.text}”</p>
            <p>You: {item.answer}</p>
            {item.danger && <DangerNote />}
          </li>
        ))}
      </ul>
    </section>
  );
}
