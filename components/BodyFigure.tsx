import type { Pain } from "@/lib/types";
import { type Feeling, Mascot } from "./mascot/Mascot";

/** Where each mark sits on the drawing, which is 381 pixels tall: from the middle, from the top, and its size. */
export const SPOTS: { area: Exclude<Pain["area"], "whole">; x: number; y: number; size: number }[] = [
  { area: "head", x: 0, y: 59, size: 56 },
  { area: "arm", x: -48, y: 237, size: 34 },
  { area: "back", x: 0, y: 235, size: 164 },
  { area: "chest", x: 0, y: 212, size: 44 },
  { area: "belly", x: 0, y: 269, size: 50 },
  { area: "leg", x: 0, y: 346, size: 46 },
];

/** Doc Buddy from head to shoes, with a red mark where it hurts. Fills a box 381 pixels tall. */
export function BodyFigure({ area, feeling, still }: { area: Pain["area"] | null; feeling?: Feeling; still?: boolean }) {
  const spot = SPOTS.find((one) => one.area === area);
  const mark = spot && (
    <span
      aria-hidden="true"
      className="absolute rounded-full bg-danger/75"
      style={{ width: spot.size, height: spot.size, left: `calc(50% + ${spot.x - spot.size / 2}px)`, top: spot.y - spot.size / 2 }}
    />
  );
  return (
    <>
      {/* A mark on her back shows from behind her. */}
      {area === "back" && mark}
      <Mascot still={still} feeling={feeling} viewBox="380 120 1288 1812" className="pointer-events-none absolute inset-0" />
      {area !== "back" && mark}
    </>
  );
}
