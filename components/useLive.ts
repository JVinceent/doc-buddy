"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const EVERY = 2000;

export type Live<V> = {
  view: V;
  /** "lost" means it can't be reached right now. "gone" means the server no longer knows this consult. */
  link: "ok" | "lost" | "gone";
  /** Sends one action. True when the server accepted it. */
  act: (action: string, details?: Record<string, unknown>) => Promise<boolean>;
};

/**
 * Asks the server for news every two seconds, and sooner when the next caption is due,
 * so both sides change together. It stops while the tab is hidden.
 */
export function useLive<V extends { nextInMs: number | null }>(url: string, first: V): Live<V> {
  const [view, setView] = useState(first);
  const [link, setLink] = useState<Live<V>["link"]>("ok");
  const asked = useRef(0);
  const shown = useRef(0);
  const plan = useRef<(ms: number) => void>(() => {});

  const send = useCallback(
    async (body?: Record<string, unknown>): Promise<boolean> => {
      const turn = ++asked.current;
      let next = EVERY;
      let done = false;
      try {
        const answer = await fetch(
          url,
          body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
        );
        if (answer.status === 404) {
          setLink("gone");
          return false;
        }
        done = answer.ok;
        if (done) {
          const news = (await answer.json()) as V;
          // A slow, older answer never replaces a newer one.
          if (turn > shown.current) {
            shown.current = turn;
            setView(news);
            setLink("ok");
            if (news.nextInMs !== null) next = Math.min(EVERY, Math.max(50, news.nextInMs + 20));
          }
        } else if (answer.status >= 500) {
          setLink("lost"); // The server can't reach what it saved. What is on screen stays, and we ask again.
        } else if (body) {
          next = 50; // The consult has moved on, so catch up.
        }
      } catch {
        setLink("lost");
      }
      plan.current(next);
      return done;
    },
    [url],
  );

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let left = false;
    plan.current = (ms) => {
      clearTimeout(timer);
      if (!left && !document.hidden) timer = setTimeout(() => void send(), ms);
    };
    const onVisible = () => (document.hidden ? clearTimeout(timer) : plan.current(0));
    document.addEventListener("visibilitychange", onVisible);
    plan.current(0);
    return () => {
      left = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [send]);

  const act = useCallback<Live<V>["act"]>((action, details) => send({ action, ...details }), [send]);
  return { view, link, act };
}
