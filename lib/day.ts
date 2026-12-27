const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", dateStyle: "short" });
const HOUR = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", hourCycle: "h23" });

/** The date in the Philippines, as "2026-12-27". */
export const manilaDay = (at: number) => DAY.format(at);

const SHORT = new Intl.DateTimeFormat("en-PH", { timeZone: "UTC", month: "short", day: "numeric" });
/** "2026-12-27" as "Dec 27". */
export const shortDay = (day: string) => SHORT.format(new Date(day));

/** The day that is `count` days after `day`. */
export const addDays = (day: string, count: number) => new Date(Date.parse(day) + count * 86_400_000).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export function greeting(at: number): string {
  const hour = Number(HOUR.format(at));
  if (hour < 11) return "Magandang umaga";
  if (hour < 13) return "Magandang tanghali";
  return hour < 18 ? "Magandang hapon" : "Magandang gabi";
}
