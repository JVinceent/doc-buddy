import { Brand } from "../Brand";
import { SampleMode } from "../SampleMode";

type Props = {
  title: string;
  /** Top right. */
  about?: string;
  /** One quiet line under the title. */
  lead?: string;
  sampleMode?: boolean;
  children: React.ReactNode;
};

export function DoctorScreen({ title, about = "Consult with Mika, 20", lead, sampleMode, children }: Props) {
  return (
    <main lang="en" className="min-h-svh bg-page px-[clamp(20px,4vw,48px)] pt-8 pb-12">
      <div className="mx-auto max-w-[960px]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Brand large />
          <div className="flex items-center gap-4">
            <SampleMode on={sampleMode} />
            <p className="text-quiet">{about}</p>
          </div>
        </header>
        <h1 className={`${lead ? "mt-10 mb-2.5" : "mt-14 mb-7"} text-[clamp(26px,3.4vw,36px)] leading-[1.2] tracking-[-0.015em]`} aria-live="polite">
          {title}
        </h1>
        {lead && (
          <p aria-live="polite" className="mb-6 min-h-[27px] text-[18px] text-quiet">
            {lead}
          </p>
        )}
        {children}
      </div>
    </main>
  );
}
