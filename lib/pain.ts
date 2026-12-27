import type { Pain } from "./types";

export const AREAS = ["head", "chest", "arm", "belly", "back", "leg", "whole"] as const;
export const SIGNS = ["breath", "faint", "numb"] as const;
export const SINCE = ["now", "today", "yesterday", "days"] as const;

/**
 * When a pain opens Help now straight away. It is also saved for the doctor, marked as urgent.
 *
 * NEEDS A REAL DOCTOR'S CHECK. No doctor has reviewed these rules or the number below yet.
 */
export const STRONG_FROM = 8;

export function needsHelpNow({ area, level, sign }: Pick<Pain, "area" | "level" | "sign">): boolean {
  return area === "chest" || (level ?? 0) >= STRONG_FROM || sign != null;
}
