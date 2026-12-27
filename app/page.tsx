import Link from "next/link";
import { Brand } from "@/components/Brand";
import { DemoLabel } from "@/components/DemoLabel";
import { Mascot } from "@/components/mascot/Mascot";

export default function Welcome() {
  return (
    <main className="paint flex min-h-svh flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-[1040px] px-6 pt-5 md:pt-7">
        <Brand />
      </div>

      {/* Phone: title, Doc Buddy, card. Wider: title and card on the left, Doc Buddy on the right. */}
      <div className="mx-auto grid w-full max-w-[1040px] flex-1 grid-rows-[auto_minmax(150px,1fr)_auto] md:grid-cols-2 md:grid-rows-[1fr_auto_1fr] md:gap-x-12 md:px-6">
        <h1 className="px-6 pt-5 text-[clamp(26px,7.9vw,38px)] leading-[1.14] tracking-[-0.02em] md:self-end md:px-0 md:pt-0">
          Nahihiya kang magtanong kay&nbsp;Doc? Tutulungan&nbsp;kita.
        </h1>

        <div className="relative mt-3 md:col-start-2 md:row-span-3 md:row-start-1 md:mt-0">
          <Mascot className="pointer-events-none absolute inset-0 md:inset-y-12" />
        </div>

        <div className="relative rounded-t-[32px] bg-white px-6 pt-6 pb-5 md:col-start-1 md:row-start-2 md:mt-8 md:rounded-[32px] md:p-8">
          <Link href="/demo" className="btn-main">
            Subukan ang demo
          </Link>
          <p className="mt-3 text-[17px] font-semibold">AI si Doc Buddy, hindi siya doktor.</p>
          <div className="mt-1 text-[14px] leading-snug text-quiet">
            <DemoLabel />
            <p>Huwag maglagay ng totoong impormasyon sa kalusugan.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
