/** The Doc Buddy mark with its name. */
export function Brand({ large = false }: { large?: boolean }) {
  return (
    <div className={`flex items-center ${large ? "gap-3" : "gap-2.5"} font-title text-[18px] font-bold`}>
      <svg aria-hidden="true" width={large ? 36 : 34} height={large ? 36 : 34} viewBox="0 0 1024 1024" className="flex-none rounded-lg">
        <rect width="1024" height="1024" fill="#006BBF" />
        <g transform="translate(230 92) scale(3.45)">
          <path fill="#fff" d="M34 60.3a8 8 0 0 1 2.3-5.7L74.6 16.3A8 8 0 0 1 80.3 14H104a86 86 0 0 1 0 172H46a12 12 0 0 1-12-12Z" />
          <path fill="#93D0FF" d="M78 14.3V44a14 14 0 0 1-14 14H34.3Q34.9 56 36.3 54.6L74.6 16.3Q76 14.9 78 14.3Z" />
          <g fill="none" stroke="#006BBF" strokeWidth="10.5" strokeLinecap="round">
            <circle cx="82" cy="101" r="22" />
            <circle cx="142" cy="101" r="22" />
            <path d="M104 98q8-7 16 0M92 146q20 16 40 0" />
          </g>
        </g>
        <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round">
          <path strokeWidth="38" d="M130 196C130 292 156 360 206 360S282 292 282 196M206 360V640C206 780 284 852 420 852H690" />
          <path strokeWidth="63" d="M130 192v14M282 192v14" />
        </g>
        <circle cx="764" cy="852" r="78" fill="#fff" />
        <circle cx="764" cy="852" r="41" fill="#006BBF" />
      </svg>
      Doc Buddy
    </div>
  );
}
