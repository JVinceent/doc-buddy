import Link from "next/link";
import { Brand } from "@/components/Brand";
import { DemoLabel } from "@/components/DemoLabel";

export default function Demo() {
  return (
    <main className="paint min-h-svh px-6 pt-5">
      <Brand />
      <h1 className="mt-10 text-[26px] leading-tight">Malapit na ang demo.</h1>
      <p className="mt-2 text-[18px]">Dito lalabas ang tawag nina Mia at Dra. Cruz.</p>
      <Link href="/" className="btn-text mt-4 -ml-2">
        Bumalik
      </Link>
      <DemoLabel className="mt-4" />
    </main>
  );
}
