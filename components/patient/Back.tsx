import Link from "next/link";
import { Icon } from "../icons";

const ROUND = "relative flex size-11 flex-none cursor-pointer items-center justify-center rounded-full bg-white text-press-dark";

/** The round button at the top left. Give it a place to go, or something to do. */
export function Back({ href, onClick, leave = false }: { href?: string; onClick?: () => void; leave?: boolean }) {
  return href ? (
    // "_top" leaves the /demo page too, instead of opening the first page inside it.
    <Link href={href} target={leave ? "_top" : undefined} aria-label="Bumalik" className={ROUND}>
      <Icon name="back" />
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label="Bumalik" className={ROUND}>
      <Icon name="back" />
    </button>
  );
}
