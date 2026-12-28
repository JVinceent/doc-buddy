"use client";

import { useEffect, useRef } from "react";

/** Opens once, right after someone comes in: what is made up here, and what really works. One tap or Escape closes it. */
export function DemoNote({ close, sampleMode }: { close: () => void; sampleMode: boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  const done = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!box.current?.open) box.current?.showModal();
    done.current?.focus();
  }, []);

  return (
    <dialog
      ref={box}
      aria-labelledby="demo-note"
      onClose={close}
      className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-[rgb(1_41_73/62%)] text-ink backdrop:bg-transparent"
    >
      <div className="flex min-h-full items-center justify-center p-5">
        <div className="w-full max-w-[400px] rounded-[28px] bg-white px-6 py-7">
          <h2 id="demo-note" className="text-[26px] leading-[1.24] tracking-[-0.01em]">
            This is a demo.
          </h2>
          <dl className="mt-5 flex flex-col gap-4 text-[17px] leading-[1.45]">
            <div>
              <dt className="font-title font-bold">What’s simulated</dt>
              <dd className="mt-0.5">The patient’s story, Dra. Cruz and what they say in the consult.</dd>
            </div>
            <div>
              <dt className="font-title font-bold">What’s real</dt>
              <dd className="mt-0.5">
                {sampleMode ? "The screens work, but the AI is off right now. You’ll see saved answers." : "The AI works. It replies in the chat and checks what you say or type in the consult."}
              </dd>
            </div>
          </dl>
          <button ref={done} type="button" className="btn-main mt-7 w-full" onClick={() => box.current?.close()}>
            Got it
          </button>
        </div>
      </div>
    </dialog>
  );
}
