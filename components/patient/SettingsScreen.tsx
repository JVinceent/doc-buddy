import { HelpButton } from "../help/HelpProvider";
import { Back } from "./Back";

/** Mika's settings pages: a way back, a title and white cards on the paint. */
export function SettingsScreen({ title, back, children }: { title: string; back: string | (() => void); children: React.ReactNode }) {
  return (
    <main className="paint min-h-svh">
      <div className="mx-auto w-full max-w-[480px] pb-6">
        <header className="flex items-center justify-between px-5 pt-5">
          {typeof back === "string" ? <Back href={back} /> : <Back onClick={back} />}
          <HelpButton />
        </header>
        <h1 className="mt-5 ml-6 pr-3 text-[26px] max-[380px]:text-[24px] leading-[1.24] tracking-[-0.01em]">{title}</h1>
        <div className="mx-4 mt-6 flex flex-col gap-3">{children}</div>
      </div>
    </main>
  );
}
