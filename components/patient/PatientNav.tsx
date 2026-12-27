import Link from "next/link";
import { Face } from "../Face";
import { Icon } from "../icons";

export function PatientNav({ patientKey, on }: { patientKey: string; on: "today" | "chat" | "plan" }) {
  const look = (active: boolean) =>
    `flex h-[72px] flex-1 flex-col items-center justify-end gap-1 pb-2 font-title text-[14px] leading-4 font-bold ${active ? "text-press" : "text-quiet"}`;
  return (
    <nav aria-label="Menu" className="bg-white">
      <div className="mx-auto flex max-w-[480px] px-5">
        <Link href={`/p/${patientKey}/today`} aria-current={on === "today" ? "page" : undefined} className={look(on === "today")}>
          <Icon name="home" size={28} />
          Ngayon
        </Link>
        <Link href={`/p/${patientKey}/chat`} aria-current={on === "chat" ? "page" : undefined} className={look(on === "chat")}>
          <Face className="size-9" />
          Doc Buddy
        </Link>
        <Link href={`/p/${patientKey}/plan`} aria-current={on === "plan" ? "page" : undefined} className={look(on === "plan")}>
          <Icon name="plan" size={28} />
          Plano
        </Link>
      </div>
    </nav>
  );
}
