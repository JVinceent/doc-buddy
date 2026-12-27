"use client";

import { useRouter } from "next/navigation";
import type { DoctorView } from "@/lib/types";
import { forgetKeys, readKeys, type DemoKeys } from "../demoKeys";
import { Go } from "../Go";
import { Icon, Tick } from "../icons";
import { useLive } from "../useLive";
import { DoctorGone } from "./DoctorGone";
import { DoctorScreen } from "./DoctorScreen";
import { fortnight, headline } from "./fortnight";

/** Where Dra. Cruz lands after logging in, and comes back to after a consult: today's one visit, and what to do next. */
export function DoctorHome({ doctorKey, hello, first }: { doctorKey: string; hello: string; first: DoctorView }) {
  const { view, link } = useLive<DoctorView>(`/api/d/${doctorKey}`, first);
  const router = useRouter();
  if (link === "gone") return <DoctorGone />;

  const { shared } = view;
  const done = view.stage === "approved";
  const alone = view.stage === "agree" && view.patientAgreed === false;
  const begun = view.stage !== "agree" || view.doctorAgreed;
  const urgent = !!shared?.pains?.some((pain) => pain.urgent);

  function open() {
    // The tab that logged in holds both keys, so it can show Mika's phone beside this page.
    const keys = JSON.parse(readKeys() ?? "null") as DemoKeys | null;
    router.push(keys?.doctorKey === doctorKey ? "/demo?as=doctor" : `/d/${doctorKey}`);
  }

  function logOut() {
    forgetKeys();
    router.replace("/login");
  }

  return (
    <DoctorScreen
      title={hello}
      lead={done || alone ? "That was your only visit today." : "You have one visit today."}
      sampleMode={view.sampleMode}
      about={
        <button type="button" className="btn-text" onClick={logOut}>
          Log out
        </button>
      }
    >
      <section aria-label="Mika’s visit" className="card">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
          <span className="flex size-14 flex-none items-center justify-center rounded-full bg-pale text-press-dark">
            <Icon name="user" size={28} />
          </span>
          <div className="flex-[1_1_200px]">
            <h2 className="text-[22px] leading-[1.3]">Mika, 20</h2>
            <p className="text-quiet">Today at 4:00 PM, online</p>
          </div>
          {done ? (
            <p className="flex items-center gap-3 text-[18px] font-semibold" role="status">
              <Tick /> Mika has her plan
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
            <p className="text-[18px]">Mika chose to go without Doc Buddy today. No notes were taken.</p>
          ) : shared ? (
            <>
              <h3 className="text-[16px] font-semibold text-quiet">Her last 14 days</h3>
              <p className={`mt-1 text-[18px] ${urgent ? "font-semibold text-danger" : ""}`}>{headline(fortnight(shared), shared)}</p>
              <Go href={`/d/${doctorKey}/summary?from=home`} className="btn-text mt-2 -ml-2">
                See the full summary
              </Go>
            </>
          ) : (
            <p className="text-[18px]">Mika has not shared any notes yet.</p>
          )}
        </div>
      </section>
    </DoctorScreen>
  );
}
