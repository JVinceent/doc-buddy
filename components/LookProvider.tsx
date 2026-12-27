"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { isNight } from "@/lib/day";
import type { Look } from "@/lib/look";

const ONE_YEAR = 365 * 24 * 60 * 60;
const keep = (cookie: string, look: Look) => {
  document.cookie = `${cookie}=${look}; path=/; max-age=${ONE_YEAR}; samesite=lax`;
};

const LookContext = createContext<{ look: Look; pick: (look: Look) => void }>({ look: "auto", pick: () => {} });
export const useLook = () => useContext(LookContext);

type Props = { cookie: string; first: Look; firstNight: boolean; children: React.ReactNode };

/** Light or dark, around Mika's screens and around the doctor's. Each side keeps its own choice. The colors are in globals.css. */
export function LookProvider({ cookie, first, firstNight, children }: Props) {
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
    keep(cookie, next);
  }

  const dark = look === "dark" || (look === "auto" && night);
  return (
    <LookContext value={{ look, pick }}>
      <div data-look={dark ? "dark" : "light"}>{children}</div>
    </LookContext>
  );
}
