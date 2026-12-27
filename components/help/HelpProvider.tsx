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
        aria-label="Tulong ngayon"
        onClose={() => setOpen(null)}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-pale text-ink"
      >
        {open && (
          <HelpNow
            body={open === "body"}
            close={
              <button type="button" onClick={hide} aria-label="Isara" className="flex size-11 cursor-pointer items-center justify-center rounded-full bg-white text-press-dark">
                <Icon name="close" size={22} />
              </button>
            }
            done={
              <button type="button" onClick={hide} className="btn-text">
                Okay na ako ngayon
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
  // The tips come before any consult, so they have no key. Help never looks it up.
  const { key = "tips" } = useParams<{ key?: string }>();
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
      Tulong
    </a>
  );
}

/** The quiet offer, shown when her words may mean she needs help now. */
export function QuietHelp({ about = "self" }: { about?: Danger }) {
  const show = useHelp();
  return (
    <button type="button" onClick={() => show(about)} className="btn-soft w-full">
      Kailangan mo ba ng tulong ngayon?
    </button>
  );
}
