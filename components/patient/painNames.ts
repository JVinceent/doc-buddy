import type { Pain } from "@/lib/types";

export const AREA_NAMES: Record<Pain["area"], string> = {
  head: "Ulo",
  chest: "Dibdib",
  arm: "Braso",
  belly: "Tiyan",
  back: "Likod",
  leg: "Binti",
  whole: "Buong katawan",
};
export const SIGN_NAMES: Record<NonNullable<Pain["sign"]>, string> = {
  breath: "Hirap akong huminga",
  faint: "Hinimatay ako o parang hihimatayin",
  numb: "Namamanhid o nanghihina ang kalahati ng katawan ko",
};
export const SINCE_NAMES: Record<NonNullable<Pain["since"]>, string> = {
  now: "Ngayon lang",
  today: "Kanina",
  yesterday: "Kahapon",
  days: "Ilang araw na",
};

/** One pain note in a line, the way the doctor would get it. */
export function painLine({ area, level, since, sign, urgent }: Pain): string {
  const facts = [
    level === null ? AREA_NAMES[area] : `${AREA_NAMES[area]}, ${level} sa 10`,
    since && `Nagsimula: ${SINCE_NAMES[since].toLowerCase()}`,
    sign && SIGN_NAMES[sign],
  ];
  return `${urgent ? "Agarang tulong: " : ""}${facts.filter(Boolean).join(". ")}`;
}
