"use client";

import { useState } from "react";
import { MAX_NAME, MIN_PASSWORD } from "@/lib/limits";
import { Field } from "./Field";
import { Go } from "./Go";
import { Back } from "./patient/Back";
import { PatientScreen } from "./patient/PatientScreen";
import { useEnter } from "./useEnter";

type Box = "name" | "email" | "password";

/** What is wrong with a box, in words that say how to fix it. The server checks again. */
function problem(box: Box, value: string): string | null {
  if (box === "name") return /^\p{L}[\p{L}\p{M} .'’-]*$/u.test(value.trim()) ? null : "Please write a nickname, using letters.";
  if (box === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? null : "Please check your email.";
  if (value.length < MIN_PASSWORD) return `Your password needs ${MIN_PASSWORD} characters or more.`;
  return new TextEncoder().encode(value).length > 72 ? "Your password is too long." : null;
}

const SAYS = {
  ready: "",
  busy: "",
  wrong: "I couldn’t make your account. Please try again.",
  taken: "This email already has an account. Log in instead.",
  wait: "Too many tries. Please wait ten minutes.",
  retry: "I couldn’t make your account. Please try again.",
};

/** For patients only. Home opens next, with three tips over it. */
export function SignUp() {
  const [boxes, setBoxes] = useState<Record<Box, string>>({ name: "", email: "", password: "" });
  const [wrong, setWrong] = useState<Box | null>(null);
  const { state, enter } = useEnter();
  const busy = state === "busy";

  const box = (id: Box) => ({
    id,
    value: boxes[id],
    "aria-invalid": wrong === id || undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setBoxes({ ...boxes, [id]: event.target.value });
      if (wrong === id) setWrong(null);
    },
  });

  function signUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const first = (["name", "email", "password"] as const).find((id) => problem(id, boxes[id])) ?? null;
    setWrong(first);
    if (first) (event.currentTarget.elements.namedItem(first) as HTMLInputElement).focus();
    else void enter("/api/sign-up", boxes, { tips: true });
  }

  return (
    <PatientScreen start={<Back href="/" />} end={null} sheet={600}>
      <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Create your account</h1>
      <form method="post" noValidate onSubmit={signUp} className="mt-4 flex flex-1 flex-col gap-3">
        <Field {...box("name")} label="What should I call you?" autoComplete="nickname" maxLength={MAX_NAME} />
        <Field {...box("email")} label="Email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} />
        <Field {...box("password")} label="Password" type="password" autoComplete="new-password" hint={`${MIN_PASSWORD} characters or more`} />
        <p role="status" className="-mt-1 min-h-6 text-[16px] text-danger">
          {wrong ? problem(wrong, boxes[wrong]) : SAYS[state]}
        </p>
        <div className="mt-auto flex flex-col gap-1">
          <p className="mb-2 text-[15px] leading-[1.4] text-quiet">I save your email and check-ins. You can delete them any time.</p>
          <button type="submit" className="btn-main" disabled={busy}>
            {busy ? "One moment…" : "Create account"}
          </button>
          <Go href="/login" className="btn-text">
            I already have an account
          </Go>
        </div>
      </form>
    </PatientScreen>
  );
}
