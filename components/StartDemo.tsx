"use client";

import { useStartDemo } from "./useStartDemo";

export function StartDemo({ label = "Subukan ang demo", className = "btn-main w-full", tips = false }: { label?: string; className?: string; tips?: boolean }) {
  const { state, start } = useStartDemo();
  return (
    <>
      <button type="button" className={className} onClick={() => start({ tips })} disabled={state === "busy"}>
        {state === "busy" ? "Sandali lang…" : label}
      </button>
      {state === "retry" && (
        <p role="status" className="mt-2 text-[16px]">
          Hindi ko nabuksan. Pakisubukan ulit.
        </p>
      )}
    </>
  );
}
