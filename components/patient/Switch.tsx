type Props = { name: string; note?: string; on: boolean; disabled?: boolean; flip: () => void };

/** One row with a switch at the end. */
export function Switch({ name, note, on, disabled, flip }: Props) {
  return (
    <li className="flex min-h-[68px] items-center justify-between gap-4">
      <span className="text-[18px] leading-[1.35]">
        {name}
        {note && <span className="block text-[16px] text-quiet">{note}</span>}
      </span>
      <button type="button" role="switch" aria-checked={on} aria-label={name} disabled={disabled} onClick={flip} className="flex h-12 w-14 flex-none cursor-pointer touch-manipulation items-center">
        <span className={`h-8 w-14 rounded-full p-[3px] ${on ? "bg-press" : "bg-[#7D8492]"}`}>
          <span className={`block size-[26px] rounded-full bg-white transition-transform ${on ? "translate-x-6" : ""}`} />
        </span>
      </button>
    </li>
  );
}
