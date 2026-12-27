"use client";

import { useEffect, useRef } from "react";
import type { DocBuddy } from "./doc-buddy.js";

/** "sad" is only for strong pain. */
export type Feeling = "welcome" | "listen" | "happy" | "sad";

type Props = {
  feeling?: Feeling;
  /** The part of the drawing to show: "x y width height". */
  viewBox?: string;
  /** A small picture that does not move. */
  still?: boolean;
  className?: string;
};

/** Doc Buddy herself. The drawing code needs a browser, so it loads after the page does. */
export function Mascot({ feeling = "welcome", viewBox = "330 150 1388 1340", still = false, className }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const buddy = useRef<DocBuddy | null>(null);
  const latest = useRef<Feeling>(feeling);

  useEffect(() => {
    let left = false;
    let watch: IntersectionObserver | undefined;

    import("./doc-buddy.js").then(({ DocBuddy }) => {
      // The page may have gone while the file was loading.
      if (left || !host.current) return;
      const made = new DocBuddy(host.current, { emotion: latest.current, viewBox, background: null, autoplay: false });
      buddy.current = made;
      if (still) return;
      // She rests while she is off the screen.
      watch = new IntersectionObserver((entries) => {
        if (entries[entries.length - 1].isIntersecting) made.start();
        else made.stop();
      });
      watch.observe(host.current);
    });

    return () => {
      left = true;
      watch?.disconnect();
      buddy.current?.destroy();
      buddy.current = null;
    };
  }, [viewBox, still]);

  useEffect(() => {
    latest.current = feeling;
    buddy.current?.play(feeling);
  }, [feeling]);

  return <div ref={host} data-mascot aria-hidden="true" className={className} />;
}
