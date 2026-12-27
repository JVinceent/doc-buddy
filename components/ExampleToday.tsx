import { HelpButton } from "./help/HelpProvider";
import { Mascot } from "./mascot/Mascot";
import { PatientNav } from "./patient/PatientNav";

/**
 * How Today looks, for the first-run tips. Every word here is a fixed example: it reads no consult,
 * and the real Today shows only what the doctor approved.
 */
export function ExampleToday() {
  return (
    <div inert className="paint flex min-h-svh flex-col overflow-clip">
      <main className="mx-auto w-full max-w-[480px] flex-1 pb-6">
        <div className="relative h-[232px]">
          <div className="absolute inset-x-0 top-0 h-[240px] overflow-hidden">
            <Mascot viewBox="0 0 2048 2048" className="absolute top-[34px] right-[-68px] size-[350px] max-[380px]:right-[-92px]" />
          </div>
          <header className="relative flex justify-end px-5 pt-5">
            <span data-tip="help">
              <HelpButton />
            </span>
          </header>
          <h1 className="relative mt-6 ml-6 w-[190px] text-[26px] leading-[1.24] tracking-[-0.01em]">Magandang umaga, Mika</h1>
        </div>

        <div className="relative mx-4 flex flex-col gap-4">
          <section className="flex h-[256px] flex-col rounded-[28px] bg-white p-6">
            <p className="text-[16px] text-quiet">Halimbawa: gamot ngayong umaga</p>
            <h2 className="mt-1 text-[26px] leading-[1.24] tracking-[-0.01em]">Sertraline 50 mg</h2>
            <p className="mt-1 whitespace-nowrap">1 tableta, pagkatapos mag-almusal</p>
            <div data-tip="dose" className="mt-auto -mb-3.5 flex flex-col gap-0.5">
              <span className="btn-main">Nainom ko na</span>
              <span className="btn-text min-h-11!">Mamaya pa</span>
            </div>
          </section>

          <section className="grid h-[94px] grid-cols-[80fr_126fr_80fr] items-center gap-3 rounded-[28px] bg-white px-6 pt-2.5 pb-1 leading-[1.35]">
            {["Gamot", "Mood", "Tulog"].map((name) => (
              <p key={name} className="text-[15px] text-quiet">
                {name}
                <strong className="mt-0.5 block font-title whitespace-nowrap">Hindi pa</strong>
              </p>
            ))}
          </section>
        </div>

        <div className="relative mx-10 mt-10 max-[380px]:mx-7">
          <p className="flex justify-between text-[16px] whitespace-nowrap">
            <span>Ika-5 araw sa 14</span>
            <span>Balik kay Doc: Dec 23</span>
          </p>
          <div className="mt-2.5 h-2.5 overflow-hidden rounded-full bg-white">
            <div className="h-full w-[35.7%] rounded-full bg-done" />
          </div>
        </div>
      </main>
      <div className="sticky bottom-0">
        <PatientNav patientKey={null} on="today" />
      </div>
    </div>
  );
}
