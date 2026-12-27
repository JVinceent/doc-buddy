import type { DoctorView } from "./types";

export type Side = "mia" | "doctor";

/** Who the story is waiting for. For the demo page only, which already holds both keys. */
export function turnOf(view: DoctorView): Side | null {
  switch (view.stage) {
    case "agree":
      if (view.patientAgreed === false || view.doctorAgreed === view.patientAgreed) return null;
      return view.patientAgreed ? "doctor" : view.doctorAgreed ? "mia" : null;
    case "call":
      return "doctor";
    case "explain":
      if (view.openQuestion) return "doctor";
      if (!view.answered) return "mia";
      return view.review.some((item) => item.check.result === "checking") ? null : "doctor";
    case "review":
      return "doctor";
    case "approved":
      return "mia";
  }
}
