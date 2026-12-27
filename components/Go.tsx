"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

/** A link that dims as soon as it is tapped, until the next page is here. The look is in globals.css. */
export function Go({ children, ...link }: ComponentProps<typeof Link>) {
  return (
    <Link {...link}>
      {children}
      <Going />
    </Link>
  );
}

const Going = () => (useLinkStatus().pending ? <span hidden data-going="" /> : null);
