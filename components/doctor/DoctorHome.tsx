"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { DoctorView } from "@/lib/types";
import { named } from "@/lib/words";
import { readKeys, type DemoKeys } from "../demoKeys";
import { DemoNote } from "../DemoNote";
import { Go } from "../Go";
import { Icon, Tick } from "../icons";
import { logOut } from "../logOut";
import { withAge } from "../NameProvider";
import { useLive } from "../useLive";
import { DoctorGone } from "./DoctorGone";
import { DoctorScreen } from "./DoctorScreen";
import { fortnight, headline } from "./fortnight";
import { JoinCode } from "./JoinCode";

/** Where Dra. Cruz lands after logging in, and comes back to after a consult: today's one visit, and what to do next. */
export function DoctorHome({ doctorKey, hello, first, note }: { doctorKey: string; hello: string; first: DoctorView; note: boolean }) {
  const { view, link } = useLive<DoctorView>(`/api/d/${doctorKey}`, first);
  const router = useRouter();
  const [noting, setNoting] = useState(note);
  if (link === "gone") return <DoctorGone />;

  const { shared, name } = view;
  const done = view.stage === "approved";
  const alone = view.stage === "agree" && view.patientAgreed === false;
  const begun = view.stage !== "agree" || view.doctorAgreed;
  const urgent = !!shared?.pains?.some((pain) => pain.urgent);

  function closeNote() {
    setNoting(false);
    // So it stays closed when she opens this page again.
    window.history.replaceState(null, "", window.location.pathname);
  }

  function open() {
    // The tab that logged in holds both keys, so it can show Mika's phone beside this page.
    const keys = JSON.parse(readKeys() ?? "null") as DemoKeys | null;
    router.push(keys?.doctorKey === doctorKey ? "/demo?as=doctor" : `/d/${doctorKey}`);
  }

  return (
    <DoctorScreen
      title={hello}
      lead={done || alone ? "That was your only visit today." : "You have one visit today."}
      sampleMode={view.sampleMode}
      about={
        <button type="button" className="btn-text" onClick={() => void logOut()}>
          Log out
        </button>
      }
    >
      <section aria-label={`${name}’s visit`} className="card">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <span className="flex size-14 flex-none items-center justify-center rounded-full bg-pale text-press-dark">
            <Icon name="user" size={28} />
          </span>
          <div className="flex-[1_1_200px]">
            <h2 className="text-[22px] leading-[1.3]">{withAge(name)}</h2>
            <p className="text-quiet">Today at 4:00 PM, online</p>
          </div>
          {done ? (
            <p className="flex items-center gap-3 text-[18px] font-semibold" role="status">
              <Tick /> {name} has her plan
            </p>
          ) : (
            !alone && (
              <button type="button" className="btn-main max-sm:w-full" onClick={open}>
                {begun ? "Continue the consult" : "Start consult"}
              </button>
            )
          )}
        </div>

        <div className="mt-6 border-t border-rest pt-5">
          {done && view.approved ? (
            <>
              <h3 className="text-[16px] font-semibold text-quiet">Next visit</h3>
              <p className="mt-1 text-[18px] wrap-anywhere">{view.approved.plan.visit}</p>
              <Go href={`/d/${doctorKey}`} className="btn-text mt-2 -ml-2">
                See the plan you approved
              </Go>
            </>
          ) : alone ? (
            <p className="text-[18px]">{name} chose to go without Doc Buddy today. No notes were taken.</p>
          ) : shared ? (
            <>
              <h3 className="text-[16px] font-semibold text-quiet">Her last 14 days</h3>
              <p className={`mt-1 text-[18px] ${urgent ? "font-semibold text-danger" : ""}`}>{named(headline(fortnight(shared), shared), name)}</p>
              <Go href={`/d/${doctorKey}/summary?from=home`} className="btn-soft mt-4">
                See the full summary
              </Go>
            </>
          ) : (
            <p className="text-[18px]">{name} has not shared any notes yet.</p>
          )}
        </div>
      </section>
      <JoinCode />
      {noting && <DemoNote close={closeNote} sampleMode={view.sampleMode} />}
    </DoctorScreen>
  );
}
