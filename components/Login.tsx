"use client";

import { useState } from "react";
import { Field } from "./Field";
import { Go } from "./Go";
import { Back } from "./patient/Back";
import { PatientScreen } from "./patient/PatientScreen";
import { useEnter } from "./useEnter";

const SAYS = {
  ready: "",
  busy: "",
  wrong: "The email or password isn’t right.",
  taken: "I couldn’t log you in. Please try again.",
  wait: "Too many tries. Please wait ten minutes.",
  retry: "I couldn’t log you in. Please try again.",
};

/** Mika's details are already filled in. The email decides whose side opens, and the server checks the password. */
export function Login() {
  const [email, setEmail] = useState("mika@gmail.com");
  const [password, setPassword] = useState("docbuddy");
  const { state, enter } = useEnter();
  const busy = state === "busy";

  function logIn(event: React.FormEvent) {
    event.preventDefault();
    if (!busy) void enter("/api/login", { email, password });
  }

  return (
    <PatientScreen start={<Back href="/" />} end={null} sheet={456}>
      <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Welcome back</h1>
      <form method="post" noValidate onSubmit={logIn} className="mt-4 flex flex-1 flex-col gap-3">
        <Field id="email" label="Email" type="email" autoComplete="username" autoCapitalize="none" spellCheck={false} value={email} onChange={(event) => setEmail(event.target.value)} />
        <Field id="password" label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
        <p role="status" className="-mt-1 min-h-6 text-[16px] text-danger">
          {SAYS[state]}
        </p>
        <div className="mt-auto flex flex-col gap-1">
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
