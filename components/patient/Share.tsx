"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import type { shareable } from "@/lib/care";
import { shortDay } from "@/lib/day";
import type { ShareChoice } from "@/lib/types";
import { readKeys, watchKeys, type DemoKeys } from "../demoKeys";
import { Go } from "../Go";
import { Icon, Tick } from "../icons";
import { logOut } from "../logOut";
import { StartDemo } from "../StartDemo";
import { forgetChat } from "./keptChat";
import { LookPicker } from "./LookPicker";
import { MOODS, SLEEPS } from "./MoodFace";
import { painLine } from "./painNames";
import { PatientGone } from "./PatientGone";
import { SettingsScreen } from "./SettingsScreen";
import { Switch } from "./Switch";

const clock = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
const ROW = "flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 text-left font-title text-[17px] font-bold text-press";

type Props = { patientKey: string; notes: ReturnType<typeof shareable>; first: ShareChoice; sharedAt: number | null; account: boolean };

/** Mika picks what the doctor may see, looks at the exact lines, and only then sends them. */
export function Share({ patientKey, notes, first, sharedAt, account }: Props) {
  const router = useRouter();
  const [pick, setPick] = useState(first);
  const [page, setPage] = useState<"pick" | "look" | "sent">("pick");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [sure, setSure] = useState<"erase" | "delete" | null>(null);
  const [gone, setGone] = useState(false);
  // Only the tab that started the demo holds the doctor's key.
  const keys = JSON.parse(useSyncExternalStore(watchKeys, readKeys, () => null) ?? "null") as DemoKeys | null;

  const groups: { kind: keyof ShareChoice; name: string; lines: string[] }[] = [
    { kind: "doses", name: "Medicine", lines: notes.doses.map((one) => `${shortDay(one.day)}: ${one.taken ? "Taken" : "Later"}`) },
    {
      kind: "moods",
      name: "Mood and sleep",
      lines: [...notes.moods.map((one) => `${shortDay(one.day)}: ${MOODS[one.level - 1]}`), ...notes.sleeps.map((one) => `${shortDay(one.day)}: ${SLEEPS[one.hours - 1]} hours of sleep`)],
    },
    { kind: "pains", name: "Pain in the body", lines: notes.pains.map(painLine) },
    { kind: "questions", name: "Questions", lines: notes.questions.map((one) => `“${one}”`) },
  ];
  const going = groups.filter((group) => pick[group.kind] && group.lines.length);

  async function save(body: object): Promise<boolean> {
    setBusy(true);
    setNote(null);
    try {
      const answer = await fetch(`/api/p/${patientKey}/share`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (answer.status === 404) setGone(true);
      else if (answer.status === 403) router.replace(`/p/${patientKey}`);
      else if (!answer.ok) throw new Error();
      else {
        router.refresh();
        return true;
      }
    } catch {
      setNote("I couldn’t do it yet. Please try again.");
    } finally {
      setBusy(false);
    }
    return false;
  }

  async function flip(kind: keyof ShareChoice) {
    const next = { ...pick, [kind]: !pick[kind] };
    setPick(next);
    if (!(await save({ ...next, keep: true }))) setPick(pick);
  }

  async function erase() {
    if (!(await save({ erase: true }))) return;
    forgetChat();
    setSure(null);
    setNote("Your check-ins and questions are erased. Your visit notes are still here.");
  }

  /** Logs out, or deletes the account first. */
  async function leave(forGood = false) {
    setBusy(true);
    setNote(null);
    if (await logOut({ forGood })) return;
    setBusy(false);
    setNote("I couldn’t do it yet. Please try again.");
  }

  if (gone) return <PatientGone />;

  if (page !== "pick") {
    return (
      <SettingsScreen title={page === "look" ? "This is what you’ll share." : "Shared."} back={() => setPage("pick")}>
        {page === "look" ? (
          <>
            <ul className="rounded-[28px] bg-white px-6 py-3">
              {going.map(({ kind, name, lines }) => (
                <li key={kind} className="py-3">
                  <h2 className="text-[17px]">{name}</h2>
                  {lines.map((line, i) => (
                    <p key={i} className="text-[18px] wrap-anywhere">
                      {line}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
            <p className="mx-6 my-2">{NOT_SEEN}</p>
            <button type="button" className="btn-main" disabled={busy} onClick={async () => (await save(pick)) && setPage("sent")}>
              Share with Dra. Cruz
            </button>
          </>
        ) : (
          <>
            <p role="status" className="flex items-center gap-3 rounded-[28px] bg-white px-6 py-5 font-semibold">
              <Tick /> Dra. Cruz can see it now.
            </p>
            <p className="mx-6 my-2">{NOT_SEEN}</p>
            <Go href={`/p/${patientKey}/today`} className="btn-main">
              Back to Home
            </Go>
          </>
        )}
        {note && (
          <p role="status" className="mx-6">
            {note}
          </p>
        )}
      </SettingsScreen>
    );
  }

  return (
    <SettingsScreen title="What can Doc see?" back={`/p/${patientKey}/today`}>
      <ul className="rounded-[28px] bg-white px-6 py-2">
        {groups.map(({ kind, name }) => (
          <Switch key={kind} name={name} on={pick[kind]} disabled={busy} flip={() => flip(kind)} />
        ))}
      </ul>
      <p className="mx-6 mt-2 mb-3">{NOT_SEEN}</p>

      <div className="rounded-[28px] bg-white px-6 py-2">
        <Go href={`/p/${patientKey}/reminders`} className={ROW}>
          Reminders
          <Icon name="right" />
        </Go>
        <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={ROW}>
          More
          <span className={more ? "rotate-180" : ""}>
            <Icon name="down" />
          </span>
        </button>
        {more && (
          <div className="pb-4">
            <p>When you speak, an AI writes it down. Your voice is not saved.</p>
            {sure ? (
              <div role="group" aria-label={sure === "delete" ? "Delete my account" : "Erase my check-ins and questions"} className="mt-3">
                <p className="font-semibold">
                  {sure === "delete"
                    ? "This deletes your account, your plan and all your notes. It can’t be undone."
                    : "This erases your medicine, mood, sleep, pain and question notes, and what you already shared with Doc."}
                </p>
                <div className="mt-1 flex flex-wrap gap-x-5">
                  <button type="button" className="btn-text px-0 text-danger" disabled={busy} onClick={() => (sure === "delete" ? leave(true) : erase())}>
                    {sure === "delete" ? "Yes, delete it" : "Yes, erase them"}
                  </button>
                  <button type="button" className="btn-text px-0" onClick={() => setSure(null)}>
                    Never mind
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-start">
                <button type="button" className="btn-text px-0 text-danger" onClick={() => setSure("erase")}>
                  Erase my check-ins and questions
                </button>
                {account && (
                  <button type="button" className="btn-text px-0 text-danger" onClick={() => setSure("delete")}>
                    Delete my account
                  </button>
                )}
              </div>
            )}
            <div className="flex flex-col items-start">
              {keys?.patientKey === patientKey && (
                <Go href={`/d/${keys.doctorKey}/summary`} className="btn-text px-0">
                  Open Dra. Cruz’s page
                </Go>
              )}
              {!account && <StartDemo label="Start over" className="btn-text px-0" />}
              <button type="button" className="btn-text px-0" disabled={busy} onClick={() => leave()}>
                Log out
              </button>
            </div>
          </div>
        )}
      </div>

      <LookPicker />

      <button type="button" className="btn-main mt-2" disabled={busy || !going.length} onClick={() => setPage("look")}>
        Review and share
      </button>
      <p role="status" className="mx-6 text-[16px]">
        {note ?? (sharedAt ? `Last shared: ${clock.format(sharedAt)}` : going.length ? "" : "You have no notes to share yet. Start on Home.")}
      </p>
    </SettingsScreen>
  );
}

const NOT_SEEN = (
  <>
    <strong>She will not see our chat.</strong> She may not read this right away, so if you need help now, tap Help.
  </>
);
