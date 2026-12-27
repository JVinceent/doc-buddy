"use client";

import { useState } from "react";
import { Go } from "./Go";
import { Back } from "./patient/Back";
import { PatientScreen } from "./patient/PatientScreen";
import { useStartDemo } from "./useStartDemo";

/** The two made-up people. Their email decides whose side opens. */
const PEOPLE: Record<string, "mia" | "doctor"> = { "mika@example.com": "mia", "dra.cruz@example.com": "doctor" };
const PASSWORD = "docbuddy";

const FIELD = "mt-1.5 h-14 w-full rounded-[20px] bg-page px-5 text-[17px] font-semibold";

/**
 * A sample, not connected to any accounts yet. The check runs in this page only.
 * What is typed is never sent or saved, and the boxes have no names, so it can't end up in an address either.
 */
export function Login() {
  const [email, setEmail] = useState("mika@example.com");
  const [password, setPassword] = useState(PASSWORD);
  const [wrong, setWrong] = useState(false);
  const { state, start } = useStartDemo();
  const busy = state === "busy";

  function logIn(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    const as = PEOPLE[email.trim().toLowerCase()];
    const ok = as !== undefined && password === PASSWORD;
    setWrong(!ok);
    if (ok) void start({ as });
  }

  return (
    <PatientScreen start={<Back href="/" />} end={null} sheet={456}>
      <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Welcome back</h1>
      <form noValidate onSubmit={logIn} className="mt-4 flex flex-1 flex-col">
        <label htmlFor="email" className="text-[16px] text-quiet">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={FIELD}
        />
        <label htmlFor="password" className="mt-3 text-[16px] text-quiet">
          Password
        </label>
        <input id="password" type="password" autoComplete="off" value={password} onChange={(event) => setPassword(event.target.value)} className={FIELD} />
        <p role="status" className="mt-2 min-h-6 text-[16px] text-danger">
          {wrong ? "The email or password isn’t right." : state === "retry" ? "I couldn’t log you in. Please try again." : ""}
        </p>

        <div className="mt-auto flex flex-col gap-1 pt-2">
          <button type="submit" className="btn-main" disabled={busy}>
            {busy ? "Logging in…" : "Log in"}
          </button>
          <Go href="/sign-up" className="btn-text">
            Create an account
          </Go>
        </div>
      </form>
    </PatientScreen>
  );
}
