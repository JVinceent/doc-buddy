"use client";

import { useStartDemo } from "./useStartDemo";

export function StartDemo({ label = "Start", className = "btn-main w-full", tips = false }: { label?: string; className?: string; tips?: boolean }) {
  const { state, start } = useStartDemo();
  return (
    <>
      <button type="button" className={className} onClick={() => start({ tips })} disabled={state === "busy"}>
        {state === "busy" ? "One moment…" : label}
      </button>
      {state === "retry" && (
        <p role="status" className="mt-2 text-[16px]">
          I couldn’t open it. Please try again.
        </p>
      )}
    </>
  );
}
