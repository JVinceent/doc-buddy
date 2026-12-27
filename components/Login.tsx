"use client";

import { useState } from "react";
import { Go } from "./Go";
import { Back } from "./patient/Back";
import { PatientScreen } from "./patient/PatientScreen";
import { useStartDemo } from "./useStartDemo";

const PEOPLE = {
  mia: { name: "Mika", role: "Patient", email: "mika@example.com" },
  doctor: { name: "Dra. Cruz", role: "Doctor", email: "dra.cruz@example.com" },
} as const;
type Person = keyof typeof PEOPLE;

const FIELD = "mt-1.5 h-14 w-full rounded-[20px] bg-page px-5 text-[17px] font-semibold";

/**
 * A sample only, not connected to any accounts. Nothing is checked, saved or sent.
 * The boxes are filled in and can't be changed, so nobody types a real email or password here.
 */
export function Login() {
  const [who, setWho] = useState<Person>("mia");
  const { state, start } = useStartDemo();
  const busy = state === "busy";

  return (
    <PatientScreen start={<Back href="/" />} end={null} sheet={530}>
      <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Welcome back</h1>

      <div role="group" aria-label="Log in as" className="mt-4 flex gap-1 rounded-[28px] bg-page p-1">
        {(Object.keys(PEOPLE) as Person[]).map((one) => (
          <button
            key={one}
            type="button"
            aria-pressed={who === one}
            disabled={busy}
            onClick={() => setWho(one)}
            className={`min-h-[52px] flex-1 cursor-pointer touch-manipulation rounded-[24px] leading-[1.25] ${who === one ? "bg-press text-white" : "text-press-dark"}`}
          >
            <span className="block font-title text-[15px] font-bold">{PEOPLE[one].name}</span>
            <span className="block text-[14px]">{PEOPLE[one].role}</span>
          </button>
        ))}
      </div>

      <label htmlFor="email" className="mt-4 text-[16px] text-quiet">
        Email
      </label>
      <input id="email" type="email" readOnly autoComplete="off" value={PEOPLE[who].email} className={FIELD} />
      <label htmlFor="password" className="mt-3 text-[16px] text-quiet">
        Password
      </label>
      <input id="password" type="password" readOnly autoComplete="off" value="made-up-word" className={FIELD} />

      <div className="mt-auto flex flex-col gap-1 pt-5">
        <button type="button" className="btn-main" disabled={busy} onClick={() => start({ as: who })}>
          {busy ? "One moment…" : "Log in"}
        </button>
        {state === "retry" && (
          <p role="status" className="mt-2 text-[16px]">
            I couldn’t open it. Please try again.
          </p>
        )}
        <Go href="/sign-up" className="btn-text">
          Create an account
        </Go>
      </div>
    </PatientScreen>
  );
}
