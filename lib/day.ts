const DAY = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila", dateStyle: "short" });
const HOUR = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", hourCycle: "h23" });

/** The date in the Philippines, as "2026-12-27". */
export const manilaDay = (at: number) => DAY.format(at);

export function greeting(at: number): string {
  const hour = Number(HOUR.format(at));
  if (hour < 11) return "Magandang umaga";
  if (hour < 13) return "Magandang tanghali";
  return hour < 18 ? "Magandang hapon" : "Magandang gabi";
}
