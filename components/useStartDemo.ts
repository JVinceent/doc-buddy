import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { type DemoKeys, saveKeys } from "./demoKeys";

/**
 * Makes a new demo and keeps its two keys in this tab. Mika's Today opens, with the first-run tips over it if asked.
 * For the doctor, a consult with Mika opens instead, on the doctor's side.
 */
export function useStartDemo() {
  const router = useRouter();
  const [state, setState] = useState<"ready" | "busy" | "retry">("ready");
  // Stays true until Today is on the screen, so a second tap can't start another demo.
  const [opening, open] = useTransition();

  async function start({ tips = false, as = "mia" }: { tips?: boolean; as?: "mia" | "doctor" } = {}) {
    setState("busy");
    try {
      const answer = await fetch("/api/demo", { method: "POST" });
      if (!answer.ok) throw new Error();
      const keys = (await answer.json()) as DemoKeys;
      saveKeys(keys);
      open(() => router.push(as === "doctor" ? "/demo?as=doctor" : `/p/${keys.patientKey}/today${tips ? "?tips=1" : ""}`));
      setState("ready");
    } catch {
      setState("retry");
    }
  }

  return { state: opening ? "busy" : state, start } as const;
}
