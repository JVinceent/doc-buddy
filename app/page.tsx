import Link from "next/link";
import { Brand } from "@/components/Brand";
import { Mascot } from "@/components/mascot/Mascot";
import { StartDemo } from "@/components/StartDemo";

export default function Welcome() {
  return (
    <main className="paint flex min-h-svh flex-col overflow-hidden">
      <div className="mx-auto w-full max-w-[1040px] px-6 pt-7">
        <Brand />
      </div>

      {/* Phone: title, Doc Buddy, card. Wider: title and card on the left, Doc Buddy on the right. */}
      <div className="mx-auto grid w-full max-w-[1040px] flex-1 grid-rows-[auto_minmax(170px,1fr)_auto] md:grid-cols-2 md:grid-rows-[1fr_auto_1fr] md:gap-x-12 md:px-6">
        <div className="px-6 pt-10 md:self-end md:px-0 md:pt-0">
          <h1 className="text-[clamp(32px,9.75vw,38px)] leading-[1.14] tracking-[-0.02em]">What did Doc say&nbsp;again?</h1>
          <p className="mt-3.5 text-[18px]">I’ll remember it for you.</p>
        </div>

        <div className="relative md:col-start-2 md:row-span-3 md:row-start-1">
          <Mascot className="pointer-events-none absolute inset-x-0 -bottom-3 h-[min(376px,calc(100%+4px))] md:inset-y-12 md:h-auto" />
        </div>

        <div data-ends-white className="relative flex min-h-[184px] flex-col gap-1.5 rounded-t-[32px] bg-white px-6 pt-8 pb-1.5 md:col-start-1 md:row-start-2 md:mt-8 md:rounded-[32px] md:p-8">
          <Link href="/sign-up" className="btn-main">
            Get started
          </Link>
          <StartDemo guest label="Continue as guest" className="btn-soft mt-1.5 min-h-14 w-full" />
          <p className="flex flex-wrap items-center justify-center text-[16px]">
            Already have an account?
            <Link href="/login" className="btn-text">
              Log in
            </Link>
          </p>
          <p className="-mt-1 text-center text-[13px] leading-[1.3] text-quiet">Doc Buddy is an AI, not a doctor. Please don’t enter real health information.</p>
        </div>
      </div>
    </main>
  );
}
