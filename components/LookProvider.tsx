"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { isNight } from "@/lib/day";
import { LOOK_COOKIE, type Look } from "@/lib/look";

const ONE_YEAR = 365 * 24 * 60 * 60;
const keep = (look: Look) => {
  document.cookie = `${LOOK_COOKIE}=${look}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
};

const LookContext = createContext<{ look: Look; pick: (look: Look) => void }>({ look: "auto", pick: () => {} });
export const useLook = () => useContext(LookContext);

/** Light or dark, around Mika's screens only. The colors are in globals.css. */
export function LookProvider({ first, firstNight, children }: { first: Look; firstNight: boolean; children: React.ReactNode }) {
  const [look, setLook] = useState(first);
  const [night, setNight] = useState(firstNight);

  // The page may stay open past 6.
  useEffect(() => {
    const check = () => setNight(isNight());
    const timer = setInterval(check, 60_000);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, []);

  function pick(next: Look) {
    setLook(next);
    keep(next);
  }

  const dark = look === "dark" || (look === "auto" && night);
  return (
    <LookContext value={{ look, pick }}>
      <div data-look={dark ? "dark" : "light"}>{children}</div>
    </LookContext>
  );
}
