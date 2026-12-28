"use client";

import { useEnter } from "./useEnter";

type Props = { label?: string; className?: string; guest?: boolean };

/** Starts a new demo. A guest has seen nothing yet, so the first tips open over Home. */
export function StartDemo({ label = "Start", className = "btn-main w-full", guest = false }: Props) {
  const { state, enter } = useEnter();
  return (
    <>
      <button type="button" className={className} onClick={() => (guest ? enter("/api/guest", {}, { tips: true }) : enter("/api/demo"))} disabled={state === "busy"}>
        {state === "busy" ? "One moment…" : label}
      </button>
      {state !== "busy" && state !== "ready" && (
        <p role="status" className="mt-2 text-[16px]">
          {state === "wrong" ? "You’re logged out. Please log in again." : "I couldn’t open it. Please try again."}
        </p>
      )}
    </>
  );
}
