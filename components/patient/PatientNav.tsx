import Link from "next/link";
import { Face } from "../Face";
import { Icon } from "../icons";

const PLACES = [
  { at: "today", name: "Ngayon", icon: "homeLine", iconOn: "home" },
  { at: "chat", name: "Doc Buddy" },
  { at: "plan", name: "Plano", icon: "plan", iconOn: "planFull" },
] as const;

/** The menu below Mika's pages. Without a key it is only a picture of the menu. */
export function PatientNav({ patientKey, on }: { patientKey: string | null; on: "today" | "chat" | "plan" }) {
  return (
    <nav aria-label="Menu" className="h-[88px] flex-none bg-white short:h-[72px]">
      <div className="mx-auto flex max-w-[480px] px-5">
        {PLACES.map((place) => {
          const active = place.at === on;
          const look = `flex h-[72px] flex-1 flex-col items-center justify-end gap-1 pb-2 font-title text-[13px] leading-4 font-bold ${active ? "text-press" : "text-quiet"}`;
          const inside = (
            <>
              {"icon" in place ? <Icon name={active ? place.iconOn : place.icon} size={28} /> : <Face className="size-9" />}
              {place.name}
            </>
          );
          return patientKey ? (
            <Link key={place.at} href={`/p/${patientKey}/${place.at}`} aria-current={active ? "page" : undefined} className={look}>
              {inside}
            </Link>
          ) : (
            <span key={place.at} data-tip={place.at} className={look}>
              {inside}
            </span>
          );
        })}
      </div>
    </nav>
  );
}
