import type { Approved } from "@/lib/types";
import { Face } from "../Face";
import { HelpButton } from "../help/HelpProvider";
import { Icon } from "../icons";
import { SampleMode } from "../SampleMode";
import { PatientNav } from "./PatientNav";

const when = new Intl.DateTimeFormat("en-PH", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Manila" });

/** What the doctor approved, word for word. */
export function MyPlan({ patientKey, approved, sampleMode }: { patientKey: string; approved: Approved; sampleMode: boolean }) {
  const { plan, asked, by, at } = approved;
  return (
    <div className="paint flex min-h-svh flex-col">
      <main className="mx-auto w-full max-w-[480px] flex-1">
        <header className="flex items-center justify-between gap-3 pt-4 pr-4 pl-6">
          <h1 className="text-[26px] leading-[1.24] tracking-[-0.01em]">Ang plano mo</h1>
          <HelpButton />
        </header>

        <div className="mx-4 mt-4 mb-6 flex flex-col gap-3">
          <div className="flex items-center gap-3 px-2">
            <Face className="size-12" />
            <p className="text-[18px] leading-snug font-semibold">Ayos, Mia! Nasa My Plan mo na ang sinabi ni Doc.</p>
          </div>

          <Card title="Gamot" text={plan.medicine} />
          <Card title={`Balik kay ${by}`} text={plan.visit} />

          <details open className="group rounded-[28px] bg-white">
            <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-3 px-6 font-title text-[17px] font-bold text-press [&::-webkit-details-marker]:hidden">
              Kailan ako hihingi ng tulong?
              <span className="group-open:rotate-180">
                <Icon name="down" />
              </span>
            </summary>
            <p className="px-6 pb-6 text-[18px] wrap-anywhere">{plan.help}</p>
          </details>

          {asked.length > 0 && (
            <section className="rounded-[28px] bg-white p-6">
              <h2 className="text-[21px] leading-[1.3]">Mga tanong mo kay Doc</h2>
              <ul className="mt-3 flex flex-col gap-4 text-[18px]">
                {asked.map((item, i) => (
                  <li key={i} className="wrap-anywhere">
                    <p className="text-quiet">“{item.question}”</p>
                    <p>
                      <strong>{by}:</strong> {item.answer}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="px-2 text-[16px]">
            Inaprubahan ni {by}, {when.format(at)}
          </p>
          <SampleMode on={sampleMode} className="px-2" />
        </div>
      </main>
      <div className="sticky bottom-0 z-10">
        <PatientNav patientKey={patientKey} on="plan" />
      </div>
    </div>
  );
}

function Card({ title, text }: { title: string; text: string }) {
  return (
    <section className="rounded-[28px] bg-white p-6">
      <h2 className="text-[21px] leading-[1.3]">{title}</h2>
      <p className="mt-1.5 text-[18px] wrap-anywhere">{text}</p>
    </section>
  );
}
