type Props = {
  /** Adds "Sample mode": the results are saved samples, and no AI is running. */
  sampleMode?: boolean;
  className?: string;
};

/** The small label that every page shows. */
export function DemoLabel({ sampleMode = false, className = "" }: Props) {
  return (
    <p className={`text-[14px] leading-snug text-quiet ${className}`}>
      Demo. Hindi totoong pasyente.{sampleMode && <strong className="whitespace-nowrap"> Sample mode</strong>}
    </p>
  );
}
