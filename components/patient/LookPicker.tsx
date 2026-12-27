"use client";

import { LOOKS, type Look } from "@/lib/look";
import { useLook } from "../LookProvider";

const NAMES: Record<Look, string> = { auto: "Auto", light: "Light", dark: "Dark" };

export function LookPicker() {
  const { look, pick } = useLook();
  return (
    <section className="rounded-[28px] bg-white px-6 py-5">
      <h2 id="look" className="text-[17px]">
        Light or dark mode
      </h2>
      <div role="group" aria-labelledby="look" className="mt-3 flex gap-1 rounded-[26px] bg-page p-1">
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
      <p className="mt-2.5 text-[15px] text-quiet">Auto turns dark from 6 PM to 6 AM.</p>
    </section>
  );
}
