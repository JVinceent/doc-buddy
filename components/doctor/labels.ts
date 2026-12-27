import type { Pain, Part } from "@/lib/types";

export const PART_NAMES: Record<Part, string> = {
  medicine: "The medicine",
  help: "When to get help",
  visit: "The next visit",
};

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
  breath: "Hard to breathe",
  faint: "Fainted or felt faint",
  numb: "Numb or weak on one side",
};
export const SINCE_NAMES: Record<NonNullable<Pain["since"]>, string> = {
  now: "just before this note",
  today: "earlier that day",
  yesterday: "the day before",
  days: "several days before",
};
