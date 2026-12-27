import { Face } from "../Face";
import { Go } from "../Go";
import { Icon } from "../icons";

const PLACES = [
  { at: "today", name: "Home", icon: "homeLine", iconOn: "home" },
  { at: "chat", name: "Doc Buddy", page: "talk" },
  { at: "plan", name: "Notes", icon: "plan", iconOn: "planFull" },
] as const;

/** The menu below Mika's pages. */
export function PatientNav({ patientKey, on }: { patientKey: string; on: "today" | "chat" | "plan" }) {
  return (
    <nav aria-label="Menu" data-ends-white className="group h-[88px] flex-none bg-white short:h-[72px]">
      <div className="mx-auto flex max-w-[480px] px-5">
        {PLACES.map((place) => {
          const active = place.at === on;
          // The tapped tab lights up at once, before its page is here.
          const look = `flex h-[72px] flex-1 flex-col items-center justify-end gap-1 pb-2 font-title text-[13px] leading-4 font-bold has-[[data-going]]:text-press! has-[[data-going]]:opacity-100 ${active ? "text-press group-has-[[data-going]]:text-quiet" : "text-quiet"}`;
          return (
            <Go
              key={place.at}
              href={`/p/${patientKey}/${"page" in place ? place.page : place.at}`}
              data-tip={place.at}
              aria-current={active ? "page" : undefined}
              className={look}
            >
              {"icon" in place ? <Icon name={active ? place.iconOn : place.icon} size={28} /> : <Face className="size-9" />}
              {place.name}
            </Go>
          );
        })}
      </div>
    </nav>
  );
}
