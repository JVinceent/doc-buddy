"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveKeys } from "./demoKeys";

/** Makes a new consult, keeps its two keys in this tab, and opens /demo. */
export function StartDemo({ label = "Subukan ang demo", className = "btn-main w-full" }: { label?: string; className?: string }) {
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

  return (
    <>
      <button type="button" className={className} onClick={start} disabled={state === "busy"}>
        {state === "busy" ? "Sandali lang…" : label}
      </button>
      {state === "retry" && (
        <p role="status" className="mt-2 text-[16px]">
          Hindi ko nabuksan. Pakisubukan ulit.
        </p>
      )}
    </>
  );
}
