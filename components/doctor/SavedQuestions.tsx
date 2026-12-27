import type { DoctorView } from "@/lib/types";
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
