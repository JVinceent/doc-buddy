"use client";

import { LOOKS, type Look } from "@/lib/look";
import { useLook } from "./LookProvider";

const NAMES: Record<Look, string> = { auto: "Auto", light: "Light", dark: "Dark" };

/** Auto, Light or Dark. Mika has them in her menu, and the doctor at the bottom of each page. */
export function LookButtons({ labelledBy, className = "" }: { labelledBy: string; className?: string }) {
  const { look, pick } = useLook();
  return (
    <div role="group" aria-labelledby={labelledBy} className={`flex gap-1 rounded-[26px] p-1 ${className}`}>
      {LOOKS.map((one) => (
        <button
          key={one}
          type="button"
          aria-pressed={look === one}
          onClick={() => pick(one)}
          className={`min-h-12 flex-1 cursor-pointer touch-manipulation rounded-[22px] font-title text-[15px] font-bold ${look === one ? "bg-press text-white" : "text-press-dark"}`}
        >
          {NAMES[one]}
        </button>
      ))}
    </div>
  );
}
