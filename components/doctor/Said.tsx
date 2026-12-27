/** One white card with someone's words in large type. */
export function Said({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-[28px] bg-white px-8 pt-7 pb-8 max-sm:px-6">
      <div className="flex min-h-6 flex-wrap items-center gap-2">
        <h3 className="mr-1 font-body text-[16px] font-semibold text-quiet">{title}</h3>
        {children}
      </div>
      <p className="mt-3 max-h-[300px] overflow-y-auto font-title text-[23px] leading-[1.38] font-bold wrap-anywhere">{text}</p>
    </div>
  );
}

/** A saved result, not a live check. */
export const SampleTag = () => <span className="rounded-full bg-rest px-2.5 py-0.5 text-[14px] whitespace-nowrap text-ink">Sample result</span>;
