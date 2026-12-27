"use client";

import { useEffect, useRef, useState } from "react";
import { HelpButton } from "./help/HelpProvider";
import { useStartDemo } from "./useStartDemo";

/** What each tip points at, and how much room it leaves around it: sides, top, bottom. */
const TIPS = [
  { at: "dose", says: "I-tap ito kapag nainom mo na.", room: [12, 20, 2] },
  { at: "chat", says: "Dito mo ako makakausap, kahit madaling-araw.", room: [-3, -4, 12] },
  { at: "help", says: "Kapag hindi ka okay, dito agad.", room: [8, 8, 8] },
] as const;

const BUBBLE = 148;
const GAP = { below: 20, above: 28 };
type Box = { left: number; top: number; width: number; height: number };

/** Three tips over the example of Today, and then a new consult starts. Tulong keeps working the whole time. */
export function Tips() {
  const { state, start } = useStartDemo();
  const busy = state === "busy";
  const [step, setStep] = useState(0);
  const [boxes, setBoxes] = useState<{ spot: Box; help: Box; tall: number; wide: number } | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const tip = TIPS[step];

  useEffect(() => {
    const find = (at: string) => document.querySelector(`[data-tip="${at}"]`);
    const measure = () => {
      const spot = find(tip.at)?.getBoundingClientRect();
      const help = find("help")?.getBoundingClientRect();
      if (spot && help) setBoxes({ spot, help, tall: window.innerHeight, wide: document.documentElement.clientWidth });
    };
    find(tip.at)?.scrollIntoView({ block: "nearest" });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [tip]);

  const ready = boxes !== null;
  useEffect(() => {
    if (ready) bubble.current?.focus({ preventScroll: true });
  }, [ready]);

  if (!boxes) return null;
  const { spot, help, tall, wide } = boxes;
  const [side, above, under] = tip.room;
  const hole = { left: spot.left - side, top: spot.top - above, width: spot.width + 2 * side, height: spot.height + above + under };
  const width = Math.min(342, wide - 48);
  const left = (wide - width) / 2;
  const below = hole.top + hole.height + GAP.below + BUBBLE <= tall;
  const arrow = Math.min(Math.max(hole.left + hole.width / 2 - left, 28), width - 52);
  const last = step === TIPS.length - 1;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* Under the shade, so it looks dimmed, but it still opens Help now. */}
      <div className="pointer-events-auto absolute flex" style={{ left: help.left, top: help.top }}>
        <HelpButton />
      </div>
      <div className="absolute rounded-[32px]" style={{ ...hole, boxShadow: "0 0 0 2000px rgba(1, 41, 73, 0.62)" }} />
      {!last && (
        <button type="button" disabled={busy} onClick={start} className="btn-text pointer-events-auto absolute top-[18px] text-white" style={{ left: left - 8 }}>
          Laktawan
        </button>
      )}
      <div
        ref={bubble}
        tabIndex={-1}
        role="dialog"
        aria-label="Tip"
        className="pointer-events-auto absolute flex flex-col justify-between rounded-[28px] bg-white px-6 py-[22px] outline-none"
        style={{ left, width, minHeight: BUBBLE, ...(below ? { top: hole.top + hole.height + GAP.below } : { bottom: tall - hole.top + GAP.above }) }}
      >
        <span aria-hidden="true" className={`absolute size-6 rotate-45 rounded-[5px] bg-white ${below ? "-top-2" : "-bottom-2"}`} style={{ left: arrow }} />
        <h2 aria-live="polite" className="relative pr-8 text-[19px] leading-[1.3] text-wrap">
          {tip.says}
        </h2>
        {state === "retry" && (
          <p role="status" className="relative mt-1 text-[16px]">
            Hindi ko nabuksan. Pakisubukan ulit.
          </p>
        )}
        <div className="relative mt-2 flex items-center justify-between">
          <p className="text-[16px] text-quiet">
            {step + 1} sa {TIPS.length}
          </p>
          <button type="button" className="btn-main min-h-12 text-[16px]" disabled={busy} onClick={() => (last ? start() : setStep(step + 1))}>
            {busy ? "Sandali lang…" : last ? "Simulan" : "Susunod"}
          </button>
        </div>
      </div>
    </div>
  );
}
