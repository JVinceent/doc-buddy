import type { Pain } from "./types";

export const AREAS = ["head", "chest", "arm", "belly", "back", "leg", "whole"] as const;
export const SINCE = ["now", "today", "yesterday", "days"] as const;

/**
 * When a pain opens Help now instead of being saved for the doctor.
 *
 * NEEDS A REAL DOCTOR'S CHECK. No doctor has reviewed these rules or the number below yet.
 */
export const STRONG_FROM = 8;

export function needsHelpNow({ area, level, signs }: Pick<Pain, "area"> & { level?: number; signs?: boolean }): boolean {
  return area === "chest" || (level ?? 0) >= STRONG_FROM || signs === true;
}
