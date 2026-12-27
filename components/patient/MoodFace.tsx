export const MOODS = ["Heavy", "A bit heavy", "Okay", "A bit light", "Light"];
/** Hours slept. */
export const SLEEPS = ["4 or less", "5 or 6", "7 or more"];

/** Calm blue to warm yellow. No red, so a heavy day never looks like a wrong answer. */
const COLORS = ["#8FA6C9", "#A3C1E6", "#BFDDF5", "#FFE39A", "#FFD25E"];
const MOUTHS = ["M34 70q16-15 32 0", "M36 68q14-8 28 0", "M36 66h28", "M35 63q15 10 30 0", "M32 60q18 22 36 0"];

/** One of five round faces. 1 is heavy, 5 is light. */
export function MoodFace({ level, size = 50 }: { level: number; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="4 4 92 92" className="block flex-none">
      <circle cx="50" cy="50" r="46" fill={COLORS[level - 1]} />
      <g fill="none" stroke="#22304A" strokeWidth="5" strokeLinecap="round">
        {level === 1 && <path d="M30 45q5 4 10 0M60 45q5 4 10 0" />}
        {level === 5 && <path d="M30 46q5-6 10 0M60 46q5-6 10 0" />}
        <path d={MOUTHS[level - 1]} />
      </g>
      {level > 1 && level < 5 && (
        <g fill="#22304A">
          <circle cx="35" cy="44" r="4.5" />
          <circle cx="65" cy="44" r="4.5" />
        </g>
      )}
    </svg>
  );
}
