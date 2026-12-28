"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { forgetKeys } from "../demoKeys";

const SAYS = {
  ready: "",
  busy: "",
  wrong: "That code isn’t right, or it has run out. Please ask for a new one.",
  wait: "Too many tries. Please wait ten minutes.",
  out: "You’re logged out. Please log in again.",
  retry: "I couldn’t open it. Please try again.",
};

/** Opens the consult of a patient who is on another device. Her phone shows the code. */
export function JoinCode() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [state, setState] = useState<keyof typeof SAYS>("ready");

  async function join(event: React.FormEvent) {
    event.preventDefault();
    if (state === "busy" || !code.trim()) return;
    setState("busy");
    try {
      const answer = await fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const { doctorKey, status } = (await answer.json()) as { doctorKey?: string; status?: string };
      if (!doctorKey) return setState(answer.status === 429 ? "wait" : status === "logged out" ? "out" : answer.status < 500 ? "wrong" : "retry");
      // This tab no longer shows both sides: the patient has her own phone.
      forgetKeys();
      router.push(`/d/${doctorKey}/home`);
      setOpen(false);
      setCode("");
      setState("ready");
    } catch {
      setState("retry");
    }
  }

  if (!open) {
    return (
      <button type="button" className="btn-text mt-4 -ml-2" onClick={() => setOpen(true)}>
        Join with a code
      </button>
    );
  }
  return (
    <form onSubmit={join} className="card mt-4">
      <label htmlFor="code" className="text-[18px] font-semibold">
        The code on your patient’s phone
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <input
          id="code"
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={8}
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
          className="h-14 w-[200px] rounded-[20px] bg-page px-5 font-title text-[22px] font-bold tracking-[0.12em]"
        />
        <button type="submit" className="btn-main" disabled={state === "busy"}>
          {state === "busy" ? "Joining…" : "Join"}
        </button>
        <button type="button" className="btn-text" onClick={() => setOpen(false)}>
          Cancel
        </button>
      </div>
      <p role="status" className="mt-2 min-h-6 text-[16px] text-danger">
        {SAYS[state]}
      </p>
    </form>
  );
}
