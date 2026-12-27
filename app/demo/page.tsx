import { Suspense } from "react";
import { Brand } from "@/components/Brand";
import { DemoView } from "@/components/DemoView";
import { StartDemo } from "@/components/StartDemo";

export default function Demo() {
  return (
    <main className="min-h-svh px-6 pt-5 pb-8">
      <div className="mx-auto max-w-[1360px]">
        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <Brand />
          <StartDemo label="Start again" className="btn-text" />
        </header>
        <Suspense>
          <DemoView />
        </Suspense>
      </div>
    </main>
  );
}
