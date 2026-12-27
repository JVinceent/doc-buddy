"use client";

import Link from "next/link";
import type { DoctorView, Pain, Shared } from "@/lib/types";
import { BodyFigure } from "../BodyFigure";
import { useLive } from "../useLive";
import { DoctorGone } from "./DoctorGone";
import { DoctorScreen } from "./DoctorScreen";
import { AREA_NAMES, SIGN_NAMES, SINCE_NAMES } from "./labels";

const when = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
const dayName = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" });

/** One page of what Mia agreed to share, in her own answers. It draws no conclusions. */
export function DoctorSummary({ doctorKey, first }: { doctorKey: string; first: DoctorView }) {
  const { view, link } = useLive<DoctorView>(`/api/d/${doctorKey}`, first);
  if (link === "gone") return <DoctorGone />;
  const { shared, saved } = view;
  const urgent = shared?.pains?.filter((pain) => pain.urgent) ?? [];
  const others = shared?.pains?.filter((pain) => !pain.urgent) ?? [];
  const questions = [...saved.map((q) => q.text), ...(shared?.questions ?? [])];

  return (
    <DoctorScreen title={shared ? "What Mia shared with you" : "Mia has not shared any notes yet."} sampleMode={view.sampleMode}>
      {shared && <p className="-mt-4 mb-6 text-[18px] text-quiet">Shared {when.format(shared.at)}</p>}
      {urgent.length > 0 && <Pains title="Urgent" note="Help now opened for Mia when she noted this: 911 and the nearest ER first." pains={urgent} />}
      {shared && (shared.doses || shared.moods) && <Days shared={shared} />}
      {others.length > 0 && <Pains title="Where it hurt" pains={others} />}

      {questions.length > 0 && (
        <section className="card mt-4">
          <h2 className="text-[21px]">Mia wants to ask</h2>
          <ul className="mt-3 flex flex-col gap-3 text-[18px]">
            {questions.map((text, i) => (
              <li key={i} className="wrap-anywhere">
                “{text}”
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="mt-6 text-quiet">From Mia’s own answers, shared with permission. This is not a diagnosis.</p>
      <Link href={`/d/${doctorKey}`} className="btn-text mt-2 -ml-2">
        Back to the plan
      </Link>
    </DoctorScreen>
  );
}

function Pains({ title, note, pains }: { title: string; note?: string; pains: Pain[] }) {
  return (
    <section className="card my-4" aria-label={title}>
      <h2 className={note ? "w-fit rounded-full bg-danger px-4 py-1 text-[18px] text-white" : "text-[21px]"}>{title}</h2>
      {note && <p className="mt-2">{note}</p>}
      <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {pains.map((pain, i) => (
          <li key={i} className="flex items-center gap-4">
            <div className="relative h-[191px] w-[136px] flex-none overflow-hidden rounded-[20px] bg-pale">
              <div className="absolute top-0 left-0 h-[381px] w-[272px] origin-top-left scale-50">
                <BodyFigure still area={pain.area} />
              </div>
            </div>
            <div>
              <p className="font-title text-[18px] font-bold">
                {AREA_NAMES[pain.area]}
                {pain.level !== null && `, ${pain.level} of 10`}
              </p>
              {pain.sign && <p className="font-semibold">{SIGN_NAMES[pain.sign]}</p>}
              {pain.since && <p>Started {SINCE_NAMES[pain.since]}</p>}
              <p className="text-[16px] text-quiet">Noted {when.format(pain.at)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every date from the first note to the last, up to 14, so a day without a note still has its place. */
function datesOf(shared: Shared): string[] {
  const noted = [...(shared.doses ?? []), ...(shared.moods ?? [])].map((one) => one.day).sort();
  const last = Date.parse(noted.at(-1)!);
  const dates: string[] = [];
  for (let at = Math.max(Date.parse(noted[0]), last - 13 * 86_400_000); at <= last; at += 86_400_000) dates.push(new Date(at).toISOString().slice(0, 10));
  return dates;
}

function Days({ shared }: { shared: Shared }) {
  const dates = datesOf(shared);
  const columns = { gridTemplateColumns: `130px repeat(${dates.length}, minmax(48px, 72px))` };
  return (
    <section className="card overflow-x-auto" aria-label="Day by day">
      {shared.moods && (
        <div className="grid items-end" style={columns}>
          <Name title="Mood" note="1 heavy, 5 light" />
          {dates.map((day) => {
            const level = shared.moods!.find((one) => one.day === day)?.level;
            return (
              <div key={day} className="flex h-[120px] flex-col items-center justify-end">
                {level ? (
                  <>
                    <span className="font-title text-[16px] font-bold">{level}</span>
                    <span aria-hidden="true" className="w-6 rounded-t-[6px] bg-press" style={{ height: level * 18 }} />
                  </>
                ) : (
                  <Nothing />
                )}
              </div>
            );
          })}
        </div>
      )}
      {shared.doses && (
        <div className="mt-6 grid items-center" style={columns}>
          <Name title="Medicine" note="dot means taken" />
          {dates.map((day) => (
            <div key={day} className="flex justify-center">
              {shared.doses!.find((one) => one.day === day)?.taken ? <span role="img" aria-label="Taken" className="size-5 rounded-full bg-press" /> : <Nothing />}
            </div>
          ))}
        </div>
      )}
      <div className="mt-4 grid text-[15px] text-quiet" style={columns}>
        <span>Date</span>
        {dates.map((day) => (
          <span key={day} className="text-center">
            {dayName.format(new Date(day))}
          </span>
        ))}
      </div>
    </section>
  );
}

const Nothing = () => <span role="img" aria-label="No note" className="my-2 h-1 w-5 rounded bg-quiet" />;

function Name({ title, note }: { title: string; note: string }) {
  return (
    <div className="leading-snug">
      <h2 className="text-[16px]">{title}</h2>
      <p className="text-[15px] text-quiet">{note}</p>
    </div>
  );
}
