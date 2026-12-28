"use client";

import { useName } from "./NameProvider";
import { named } from "@/lib/words";

const NAMES = {
  mia: ["Doc explains", "You explain", "Doc approves"],
  doctor: ["You explain", "Mika explains", "You approve"],
};

/** The whole consult in three words each, the same three on both sides. `now` is counted from 0. */
export function Steps({ side, now }: { side: keyof typeof NAMES; now: number }) {
  const who = useName();
  return (
    <ol aria-label="Steps of the consult" className={`flex gap-2 leading-tight ${side === "mia" ? "text-[13px]" : "max-w-[520px] text-[15px]"}`}>
      {NAMES[side].map((name, i) => (
        <li key={name} aria-current={i === now ? "step" : undefined} className={`flex-1 ${i === now ? "font-semibold" : "text-quiet"}`}>
          <span aria-hidden="true" className={`mb-1.5 block h-1.5 rounded-full ${i < now ? "bg-done" : i === now ? "bg-press" : "bg-rest"}`} />
          {named(name, who)}
        </li>
      ))}
    </ol>
  );
}
