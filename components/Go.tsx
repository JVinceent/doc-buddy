"use client";

import Link, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

/**
 * A link that dims as soon as it is tapped, until the next page is here. The look is in globals.css.
 * The whole page is loaded before the tap, so whatever saves something must call router.refresh() to drop the old copies.
 */
export function Go({ children, ...link }: ComponentProps<typeof Link>) {
  return (
    <Link prefetch {...link}>
      {children}
      <Going />
    </Link>
  );
}

const Going = () => (useLinkStatus().pending ? <span hidden data-going="" /> : null);
