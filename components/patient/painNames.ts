import type { Pain } from "@/lib/types";

export const AREA_NAMES: Record<Pain["area"], string> = {
  head: "Head",
  chest: "Chest",
  arm: "Arm",
  belly: "Belly",
  back: "Back",
  leg: "Leg",
  whole: "Whole body",
};
export const SIGN_NAMES: Record<NonNullable<Pain["sign"]>, string> = {
  breath: "It’s hard to breathe",
  faint: "I fainted, or feel like I will",
  numb: "One side of my body is numb or weak",
};
export const SINCE_NAMES: Record<NonNullable<Pain["since"]>, string> = {
  now: "Just now",
  today: "Earlier today",
  yesterday: "Yesterday",
  days: "Days ago",
};

/** One pain note in a line, the way the doctor would get it. */
export function painLine({ area, level, since, sign, urgent }: Pain): string {
  const facts = [
    level === null ? AREA_NAMES[area] : `${AREA_NAMES[area]}, ${level} of 10`,
    since && `Started: ${SINCE_NAMES[since].toLowerCase()}`,
    sign && SIGN_NAMES[sign],
  ];
  return `${urgent ? "Urgent: " : ""}${facts.filter(Boolean).join(". ")}`;
}
