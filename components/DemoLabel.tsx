/** The small label that every page shows. */
export function DemoLabel({ className = "" }: { className?: string }) {
  return <p className={`text-[14px] leading-snug text-quiet ${className}`}>Demo. Hindi totoong pasyente.</p>;
}
