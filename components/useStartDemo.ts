import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveKeys } from "./demoKeys";

/** Makes a new consult, keeps its two keys in this tab, and opens /demo. */
export function useStartDemo() {
  const router = useRouter();
  const [state, setState] = useState<"ready" | "busy" | "retry">("ready");

  async function start() {
    setState("busy");
    try {
      const answer = await fetch("/api/consult", { method: "POST" });
      if (!answer.ok) throw new Error();
      saveKeys(await answer.json());
      setState("ready");
      router.push("/demo");
    } catch {
      setState("retry");
    }
  }

  return { state, start };
}
