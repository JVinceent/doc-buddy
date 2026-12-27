import { DemoLabel } from "../DemoLabel";
import { HelpButton } from "../help/HelpProvider";
import { type Feeling, Mascot } from "../mascot/Mascot";

type Props = {
  /** Top left. */
  title: React.ReactNode;
  feeling?: Feeling;
  /** Between the top row and the card, in place of the usual large Doc Buddy. */
  scene?: React.ReactNode;
  /** Says that answers come from the saved sample, not from an AI. */
  sampleMode?: boolean;
  children: React.ReactNode;
};

/** The frame of Mia's screens: paint behind, Doc Buddy in the middle, a white card below. */
export function PatientScreen({ title, feeling = "welcome", scene, sampleMode, children }: Props) {
  return (
    <main className="paint flex min-h-svh flex-col overflow-hidden">
      <header className="mx-auto flex w-full max-w-[480px] items-center justify-between gap-3 pt-4 pr-4 pl-6">
        <h1 className="flex items-center gap-2.5 text-[20px] leading-tight">{title}</h1>
        <HelpButton />
      </header>
      {scene ?? (
        <div className="relative mx-auto mt-3 min-h-[160px] w-full max-w-[480px] flex-1">
          <Mascot feeling={feeling} viewBox="330 150 1388 1100" className="pointer-events-none absolute inset-0" />
        </div>
      )}
      <section className="relative rounded-t-[32px] bg-white">
        <div className="mx-auto flex min-h-[250px] w-full max-w-[480px] flex-col px-6 pt-6 pb-4">
          {children}
          <DemoLabel sampleMode={sampleMode} className="mt-3 text-center" />
        </div>
      </section>
    </main>
  );
}
