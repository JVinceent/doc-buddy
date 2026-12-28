"use client";

import { useEffect, useRef, useState } from "react";

/** `at` is the data-tip it points at. `room` is how much space it leaves around that: sides, top, bottom. */
export type Tip = { at: string; says: string; more?: string; room: readonly [number, number, number] };

type Props = {
  tips: readonly Tip[];
  close: () => void;
  /** The word on the last button. */
  done?: string;
  /** Laid over the page's own Help button, which looks dimmed but still opens Help. */
  help?: React.ReactNode;
  /** Tells the page which tip is open, counted from 0. */
  moved?: (step: number) => void;
};

const BUBBLE = 148;
const GAP = { below: 20, above: 28, beside: 24 };
type Box = { left: number; top: number; width: number; height: number };

/** The first one that takes up space. A hidden copy doesn't count. */
const find = (at: string) => [...document.querySelectorAll(`[data-tip="${at}"]`)].find((one) => one.getClientRects().length > 0);

/** Points at the real page, one thing at a time. The page under it stays as it is and keeps working. */
export function Tour({ tips, close, done = "Got it", help, moved }: Props) {
  const [step, setStep] = useState(0);
  const [boxes, setBoxes] = useState<{ spot: Box; help?: Box; size: number; tall: number; wide: number } | null>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const { at, says, more, room } = tips[step];
  const ready = boxes !== null;

  useEffect(() => {
    const measure = () => {
      const spot = find(at)?.getBoundingClientRect();
      const size = Math.max(BUBBLE, bubble.current?.offsetHeight ?? 0);
      if (spot) setBoxes({ spot, help: find("help")?.getBoundingClientRect(), size, tall: window.innerHeight, wide: document.documentElement.clientWidth });
    };
    const target = find(at);
    // Something taller than the window is already in sight, and moving the page would only confuse.
    if (target && target.getBoundingClientRect().height < window.innerHeight) target.scrollIntoView({ block: "nearest" });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(document.body);
    if (target) watch.observe(target);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      watch.disconnect();
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [at, ready]);

  useEffect(() => {
    if (ready) bubble.current?.focus({ preventScroll: true });
  }, [ready]);

  if (!boxes) return null;
  const { spot, size, tall, wide } = boxes;
  const [side, above, under] = room;
  const hole = { left: spot.left - side, top: spot.top - above, width: spot.width + 2 * side, height: spot.height + above + under };
  const width = Math.min(342, wide - 48);
  const last = step === tips.length - 1;

  // A whole device fills the height, so its bubble goes beside it. Anything else has it below, or above when there is no room.
  const right = hole.left + hole.width;
  const beside = hole.height < tall * 0.6 ? null : wide - right >= width + 2 * GAP.beside ? "right" : hole.left >= width + 2 * GAP.beside ? "left" : null;
  const below = hole.top + hole.height + GAP.below + size <= tall;
  const left = beside === "right" ? right + GAP.beside : beside === "left" ? hole.left - GAP.beside - width : (wide - width) / 2;
  const middle = (Math.max(hole.top, 0) + Math.min(hole.top + hole.height, tall)) / 2;
  const place = beside
    ? { top: Math.max(16, middle - size / 2) }
    : below
      ? { top: hole.top + hole.height + GAP.below }
      : { bottom: Math.max(16, Math.min(tall - hole.top + GAP.above, tall - size - 16)) };
  const arrow = beside
    ? { top: "calc(50% - 12px)", [beside === "right" ? "left" : "right"]: -8 }
    : { left: Math.min(Math.max(hole.left + hole.width / 2 - left, 28), width - 52), [below ? "top" : "bottom"]: -8 };

  function next() {
    if (last) return close();
    setStep(step + 1);
    moved?.(step + 1);
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {help && boxes.help && (
        // Under the shade, so it looks dimmed, but it still opens Help now.
        <div className="pointer-events-auto absolute flex" style={{ left: boxes.help.left, top: boxes.help.top }}>
          {help}
        </div>
      )}
      <div className="absolute rounded-[32px]" style={{ ...hole, boxShadow: "0 0 0 4000px rgba(1, 41, 73, 0.62)" }} />
      {tips.length > 2 && !last && (
        <button type="button" onClick={close} className="btn-text pointer-events-auto absolute top-[18px] text-white" style={{ left: left - 8 }}>
          Skip
        </button>
      )}
      <div
        ref={bubble}
        tabIndex={-1}
        role="dialog"
        aria-label="Tip"
        className="pointer-events-auto absolute flex flex-col justify-between rounded-[28px] bg-white px-6 py-[22px] outline-none"
        style={{ left, width, minHeight: BUBBLE, ...place }}
      >
        <span aria-hidden="true" className="absolute size-6 rotate-45 rounded-[5px] bg-white" style={arrow} />
        <div aria-live="polite" className="relative">
          <h2 className="pr-8 text-[19px] leading-[1.3] text-wrap">{says}</h2>
          {more && <p className="mt-2 text-[16px] leading-[1.45]">{more}</p>}
        </div>
        <div className="relative mt-3 flex items-center justify-between">
          <p className="text-[16px] text-quiet">{tips.length > 1 && `${step + 1} of ${tips.length}`}</p>
          <button type="button" className="btn-main min-h-12 text-[16px]" onClick={next}>
            {last ? done : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}
