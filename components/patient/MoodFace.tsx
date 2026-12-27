export const MOODS = ["Mabigat", "Medyo mabigat", "Sakto lang", "Medyo magaan", "Magaan"];
/** Hours slept. */
export const SLEEPS = ["4 pababa", "5 o 6", "7 pataas"];
const MOUTHS = ["M88 164q24-30 48 0", "M92 157q20-13 40 0", "M92 150h40", "M92 144q20 15 40 0", "M87 139q25 34 50 0"];

/** One of five faces. 1 is heavy, 5 is light. */
export function MoodFace({ level, size = 54 }: { level: number; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="12 0 200 200" className="block flex-none">
      <path fill="#006BBF" d="M34 60.3a8 8 0 0 1 2.3-5.7L74.6 16.3A8 8 0 0 1 80.3 14H104a86 86 0 0 1 0 172H46a12 12 0 0 1-12-12Z" />
      <path fill="#93D0FF" d="M78 14.3V44a14 14 0 0 1-14 14H34.3Q34.9 56 36.3 54.6L74.6 16.3Q76 14.9 78 14.3Z" />
      <g fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round">
        <circle cx="82" cy="101" r="22" />
        <circle cx="142" cy="101" r="22" />
        <path d="M104 98q8-7 16 0" />
        <path d={MOUTHS[level - 1]} />
      </g>
    </svg>
  );
}
