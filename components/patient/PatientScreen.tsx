import { HelpButton } from "../help/HelpProvider";
import { type Feeling, Mascot } from "../mascot/Mascot";
import { SampleMode } from "../SampleMode";

type Props = {
  /** Top left. */
  start: React.ReactNode;
  /** Top right. The help button, unless a page has no consult yet. */
  end?: React.ReactNode;
  feeling?: Feeling;
  /** The part of Doc Buddy to show: "x y width height". Its bottom edge meets the card. */
  viewBox?: string;
  /** Between the top row and the card, in place of the usual large Doc Buddy. */
  scene?: React.ReactNode;
  /** How tall the white card is on a phone 844 pixels tall. It gives way on shorter ones. */
  sheet?: number;
  /** Says that answers come from the saved sample, not from an AI. */
  sampleMode?: boolean;
  children: React.ReactNode;
};

/** The frame of Mika's screens: paint behind, Doc Buddy in the middle, a white card below. */
export function PatientScreen({ start, end = <HelpButton />, feeling = "welcome", viewBox = "410 -83 1248 1280", scene, sheet = 404, sampleMode, children }: Props) {
  return (
    <main className="paint flex min-h-svh flex-col overflow-hidden">
      <div className="relative mx-auto flex min-h-[160px] w-full max-w-[480px] flex-1 flex-col">
        {!scene && <Mascot feeling={feeling} viewBox={viewBox} className="pointer-events-none absolute inset-0" />}
        <header className="relative flex items-center justify-between gap-3 px-5 pt-5">
          {start}
          {end}
        </header>
        {scene}
      </div>
      <section data-ends-white className="relative flex flex-none flex-col rounded-t-[32px] bg-white transition-[min-height] duration-500" style={{ minHeight: `min(${sheet}px, calc(100svh - 160px))` }}>
        <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col px-6 pt-8 pb-7 short:pt-5 short:pb-5">{children}</div>
        <SampleMode on={sampleMode} className="absolute inset-x-0 bottom-1.5 text-center" />
      </section>
    </main>
  );
}

/** "Doc Buddy" at the top left, on the screens with no way back. */
export const Name = () => <p className="ml-1 font-title text-[20px] leading-tight font-bold">Doc Buddy</p>;
