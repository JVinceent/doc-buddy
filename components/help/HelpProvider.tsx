"use client";

import { useParams } from "next/navigation";
import { createContext, useCallback, useContext, useRef, useState } from "react";
import type { Danger } from "@/lib/safety";
import { Icon } from "../icons";
import { HelpNow } from "./HelpNow";

const OpenHelp = createContext<(about?: Danger) => void>(() => {});

/** Opens Help now over the current screen. It is already loaded, so it works with no connection. */
export const useHelp = () => useContext(OpenHelp);

export function HelpProvider({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Danger | null>(null);

  const show = useCallback((about: Danger = "self") => {
    setOpen(about);
    if (!box.current?.open) box.current?.showModal();
  }, []);
  const hide = () => box.current?.close();

  return (
    <OpenHelp value={show}>
      {children}
      <dialog
        ref={box}
        aria-label="Help now"
        onClose={() => setOpen(null)}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-pale text-ink"
      >
        {open && (
          <HelpNow
            body={open === "body"}
            close={
              <button type="button" onClick={hide} aria-label="Close" className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-press-dark">
                <Icon name="close" size={22} />
              </button>
            }
            done={
              <button type="button" onClick={hide} className="btn-text">
                I’m okay now
              </button>
            }
          />
        )}
      </dialog>
    </OpenHelp>
  );
}

/** On every one of Mika's screens. Without JavaScript it is still a link to the same help. */
export function HelpButton() {
  const show = useHelp();
  const { key } = useParams<{ key: string }>();
  return (
    <a
      href={`/p/${key}/help`}
      onClick={(event) => {
        event.preventDefault();
        show();
      }}
      className="btn-soft min-h-11 flex-none gap-2 rounded-[22px] bg-white px-[18px] text-[15px] whitespace-nowrap"
    >
      <Icon name="help" />
      Help
    </a>
  );
}

/** The quiet offer on Home after a heavy mood. Never in a consult: she is already with her doctor, who sees the danger note instead. */
export function QuietHelp() {
  const show = useHelp();
  return (
    <button type="button" onClick={() => show()} className="btn-soft w-full">
      Do you need help now?
    </button>
  );
}
