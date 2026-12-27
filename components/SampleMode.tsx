/** Shown only while the results are saved samples and no AI is running. */
export function SampleMode({ on, className = "" }: { on: boolean | undefined; className?: string }) {
  return on ? <p className={`text-[14px] leading-snug font-semibold text-quiet ${className}`}>Sample mode</p> : null;
}
