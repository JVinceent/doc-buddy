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
export const SINCE_NAMES: Record<Pain["since"], string> = {
  now: "Ngayon lang",
  today: "Kanina",
  yesterday: "Kahapon",
  days: "Ilang araw na",
};
