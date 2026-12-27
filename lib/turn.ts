import type { DoctorView } from "./types";

export type Side = "mia" | "doctor";

/** Who the story is waiting for. For the demo page only, which already holds both keys. */
export function turnOf(view: DoctorView): Side | null {
  switch (view.stage) {
    case "agree":
      if (view.patientAgreed === false || view.doctorAgreed === view.patientAgreed) return null;
      return view.patientAgreed ? "doctor" : view.doctorAgreed ? "mia" : null;
    case "call":
      // Doc Buddy starts the questions by herself, so only Mika's question waits for the doctor.
      return view.openQuestion ? "doctor" : null;
    case "explain":
      return view.openQuestion ? "doctor" : "mia";
    case "review":
      return "doctor";
    case "approved":
      return "mia";
  }
}
