"use client";

import { useEnter } from "./useEnter";

export function StartDemo({ label = "Start", className = "btn-main w-full" }: { label?: string; className?: string }) {
  const { state, enter } = useEnter();
  return (
    <>
      <button type="button" className={className} onClick={() => enter("/api/demo")} disabled={state === "busy"}>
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
