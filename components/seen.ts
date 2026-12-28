import { useSyncExternalStore } from "react";

/** What was already explained in this tab, so nobody has to read it twice. Logging out forgets it. */
type Lesson = "devices" | "words";

const NAME = (what: Lesson) => `doc-buddy-seen-${what}`;
const listeners = new Set<() => void>();
const tellAll = () => listeners.forEach((tell) => tell());

function watch(tell: () => void) {
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
  };
}

export const useSeen = (what: Lesson) => useSyncExternalStore(watch, () => sessionStorage.getItem(NAME(what)) !== null, () => true);

export function markSeen(what: Lesson) {
  sessionStorage.setItem(NAME(what), "1");
  tellAll();
}

export function forgetSeen() {
  for (const what of ["devices", "words"] as const) sessionStorage.removeItem(NAME(what));
  tellAll();
}
