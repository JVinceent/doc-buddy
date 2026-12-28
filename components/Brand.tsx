/** The Doc Buddy logo, the same one as public/favicon.svg, with its name. */
export function Brand({ large = false }: { large?: boolean }) {
  return (
    <div className={`flex items-center ${large ? "gap-3" : "gap-2.5"} font-title text-[18px] font-bold`}>
      <svg aria-hidden="true" width={large ? 38 : 36} height={large ? 38 : 36} viewBox="24 17 172 172" className="flex-none">
        <path fill="#1B3A9C" d="M30 74Q30 66 36 60L72 24Q78 18 86 18H104C156 18 190 54 190 104S156 188 104 188H60C40 188 30 178 30 158Z" />
        <path fill="#7FA9FA" d="M80 19.5V48C80 60 72 68 60 68H31Q32.5 63.5 36 60L72 24Q75.5 20.5 80 19.5Z" />
        <circle cx="76" cy="116" r="33" fill="#fff" />
        <circle cx="148" cy="116" r="33" fill="#fff" />
        <path d="M104 112h16" stroke="#fff" strokeWidth="13" />
        <circle cx="78" cy="118" r="18" fill="#0F1F55" />
        <circle cx="146" cy="118" r="18" fill="#0F1F55" />
      </svg>
      Doc Buddy
    </div>
  );
}
