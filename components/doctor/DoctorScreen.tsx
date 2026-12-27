import { Brand } from "../Brand";
import { DemoLabel } from "../DemoLabel";

export function DoctorScreen({ title, sampleMode, children }: { title: string; sampleMode?: boolean; children: React.ReactNode }) {
  return (
    <main lang="en" className="min-h-svh bg-page px-[clamp(20px,4vw,48px)] pt-8 pb-12">
      <div className="mx-auto max-w-[960px]">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <Brand />
          <div className="text-right">
            <p className="text-quiet">Consult with Mia, 20</p>
            <DemoLabel sampleMode={sampleMode} />
          </div>
        </header>
        <h1 className="mt-8 mb-6 text-[clamp(26px,3.4vw,36px)] leading-[1.2] tracking-[-0.015em]" aria-live="polite">
          {title}
        </h1>
        {children}
      </div>
    </main>
  );
}
