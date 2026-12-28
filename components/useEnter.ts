import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { type DemoKeys, saveKeys } from "./demoKeys";
import { forgetSeen } from "./seen";

/** What the server said when it did not let someone in. "retry" means it could not be reached. */
export type Refused = "wrong" | "taken" | "wait" | "retry";
type Entered = DemoKeys & { as?: "mia" | "doctor" };

const REFUSED: Record<number, Refused> = { 401: "wrong", 409: "taken", 429: "wait" };

/**
 * Logs in, signs up, lets a guest in or starts a new demo, and keeps the two keys in this tab.
 * Home opens next, or the doctor's own Home for her. Anyone who just came in first reads that this is a demo, then sees the tips if asked.
 */
export function useEnter() {
  const router = useRouter();
  const [state, setState] = useState<"ready" | "busy" | Refused>("ready");
  // Stays true until Home is on the screen, so a second tap can't start another one.
  const [opening, open] = useTransition();

  async function enter(path: "/api/login" | "/api/sign-up" | "/api/guest" | "/api/demo", details: Record<string, string> = {}, { tips = false } = {}) {
    setState("busy");
    try {
      const answer = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(details) });
      if (!answer.ok) return setState(REFUSED[answer.status] ?? "retry");
      const { as, ...keys } = (await answer.json()) as Entered;
      // Coming in is a new visit, so everything is explained again. "Start over" is the same visit.
      if (path !== "/api/demo") forgetSeen();
      saveKeys(keys);
      const first = path === "/api/demo" ? "" : `?demo=1${tips ? "&tips=1" : ""}`;
      open(() => router.push((as === "doctor" ? `/d/${keys.doctorKey}/home` : `/p/${keys.patientKey}/today`) + first));
      setState("ready");
    } catch {
      setState("retry");
    }
  }

  return { state: opening ? "busy" : state, enter } as const;
}
