import type { Shared } from "@/lib/types";
import { type OneDay, dayInWords, sampleNote } from "./fortnight";

const ROW = "grid grid-cols-[116px_minmax(0,1fr)] items-center gap-x-3";
const COLUMNS = "grid grid-cols-[repeat(14,minmax(0,1fr))]";
const month = (day: string, style: "long" | "short") => new Intl.DateTimeFormat("en-PH", { month: style, timeZone: "UTC" }).format(new Date(day));

/** The middle of a day's column, and how far down a mood sits, both in percent. */
const across = (i: number) => (i + 0.5) * (100 / 14);
const down = (mood: number) => 100 - (mood - 1) * 25;

/** Mood, sleep and medicine for 14 days. `look` tells the page which day she is pointing at. */
export function FortnightChart({ days, shared, look }: { days: OneDay[]; shared: Shared; look: (words: string | null) => void }) {
  const moods = days.flatMap(({ mood }, i) => (mood ? [{ i, mood }] : []));
  const slept = days.flatMap(({ sleep }, i) => (sleep ? [i] : []));
  const from = month(days[0].day, "short");
  const to = month(days.at(-1)!.day, "short");
  const feelings = shared.moods || shared.sleeps;

  return (
    <section aria-label="Fourteen days" className="overflow-x-auto overflow-y-hidden rounded-[28px] bg-white px-8 py-7 max-sm:px-6">
      <div className="relative min-w-[600px]" onMouseLeave={() => look(null)}>
        <div className="absolute -inset-y-2 right-0 left-32 grid grid-cols-[repeat(14,minmax(0,1fr))]">
          {days.map((one) => {
            const words = dayInWords(one, shared);
            return (
              <button
                key={one.day}
                type="button"
                aria-label={words}
                onMouseEnter={() => look(words)}
                onFocus={() => look(words)}
                onBlur={() => look(null)}
                onClick={() => look(words)}
                className={`rounded-[12px] ${one.sample ? "hover:bg-page" : "bg-pale"}`}
              />
            );
          })}
        </div>

        <div className="pointer-events-none relative">
          {feelings && (
            <>
              <div className={ROW}>
                <Name title="Mood" note="1 heavy, 5 light" />
                <div className="relative my-3.5 h-[104px]">
                  <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                    <polyline
                      points={moods.map(({ i, mood }) => `${across(i)},${down(mood)}`).join(" ")}
                      fill="none"
                      stroke="var(--color-press)"
                      strokeWidth="3"
                      vectorEffect="non-scaling-stroke"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    />
                  </svg>
                  {[...new Set([moods[0], moods.at(-1)])].map(
                    (end) =>
                      end && (
                        <span key={end.i} aria-hidden="true" className="absolute" style={{ left: `${across(end.i)}%`, top: `${down(end.mood)}%` }}>
                          <span className="absolute -top-1.5 -left-1.5 size-3 rounded-full bg-press" />
                          <strong className="absolute -top-8 -translate-x-1/2 font-title text-[14px]">{end.mood}</strong>
                        </span>
                      ),
                  )}
                </div>
              </div>

              <div className={`${ROW} mt-7`}>
                <Name title="Sleep" note="hours a night" />
                <div className={`${COLUMNS} h-24`}>
                  {days.map(({ day, sleep }, i) => (
                    <span key={day} aria-hidden="true" className="flex flex-col items-center justify-end gap-1.5">
                      {sleep && (
                        <>
                          {(i === slept[0] || i === slept.at(-1)) && <strong className="font-title text-[14px] leading-none whitespace-nowrap">{sleep.name}</strong>}
                          <span className="w-1/2 max-w-[22px] rounded-t-[4px] bg-press" style={{ height: `${(sleep.hours / 8) * 100}%` }} />
                        </>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {shared.doses && (
            <div className={`${ROW} ${feelings ? "mt-8" : ""}`}>
              <Name title="Medicine" note={`${days.filter((one) => one.taken).length} of 14 days`} />
              <div className={COLUMNS}>
                {days.map(({ day, taken }) => (
                  <span key={day} aria-hidden="true" className="flex h-6 items-center justify-center">
                    <span className={taken ? "size-5 rounded-full bg-press" : "h-1 w-5 rounded-[2px] bg-quiet"} />
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className={`${ROW} mt-4 text-[14px] text-quiet`}>
            <span>{from === to ? month(days[0].day, "long") : `${from} to ${to}`}</span>
            <div aria-hidden="true" className={COLUMNS}>
              {days.map(({ day, sample }) => (
                <span key={day} className={`text-center ${sample ? "" : "font-bold text-ink"}`}>
                  {Number(day.slice(-2))}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
      <p className="sticky left-0 mt-4 w-fit text-[14px] font-semibold">{sampleNote(days)}</p>
    </section>
  );
}

const Name = ({ title, note }: { title: string; note: string }) => (
  <div className="leading-[1.35]">
    <h2 className="text-[16px]">{title}</h2>
    <span className="text-[15px] text-quiet">{note}</span>
  </div>
);
