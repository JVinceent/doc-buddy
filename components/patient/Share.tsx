"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import type { shareable } from "@/lib/care";
import { shortDay } from "@/lib/day";
import type { ShareChoice } from "@/lib/types";
import { readKeys, watchKeys, type DemoKeys } from "../demoKeys";
import { Icon, Tick } from "../icons";
import { StartDemo } from "../StartDemo";
import { MOODS, SLEEPS } from "./MoodFace";
import { painLine } from "./painNames";
import { PatientGone } from "./PatientGone";
import { SettingsScreen } from "./SettingsScreen";
import { Switch } from "./Switch";

const clock = new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Manila" });
const ROW = "flex min-h-[60px] w-full cursor-pointer items-center justify-between gap-3 text-left font-title text-[17px] font-bold text-press";

type Props = { patientKey: string; notes: ReturnType<typeof shareable>; first: ShareChoice; sharedAt: number | null };

/** Mika picks what the doctor may see, looks at the exact lines, and only then sends them. */
export function Share({ patientKey, notes, first, sharedAt }: Props) {
  const router = useRouter();
  const [pick, setPick] = useState(first);
  const [page, setPage] = useState<"pick" | "look" | "sent">("pick");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const [sure, setSure] = useState(false);
  const [gone, setGone] = useState(false);
  // Only the tab that started the demo holds the doctor's key.
  const keys = JSON.parse(useSyncExternalStore(watchKeys, readKeys, () => null) ?? "null") as DemoKeys | null;

  const groups: { kind: keyof ShareChoice; name: string; lines: string[] }[] = [
    { kind: "doses", name: "Gamot", lines: notes.doses.map((one) => `${shortDay(one.day)}: ${one.taken ? "Nainom na" : "Mamaya pa"}`) },
    {
      kind: "moods",
      name: "Mood at tulog",
      lines: [...notes.moods.map((one) => `${shortDay(one.day)}: ${MOODS[one.level - 1]}`), ...notes.sleeps.map((one) => `${shortDay(one.day)}: ${SLEEPS[one.hours - 1]} oras na tulog`)],
    },
    { kind: "pains", name: "Nararamdaman sa katawan", lines: notes.pains.map(painLine) },
    { kind: "questions", name: "Mga tanong", lines: notes.questions.map((one) => `“${one}”`) },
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
      setNote("Hindi ko pa nagawa. Pakisubukan ulit.");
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
    setSure(false);
    setNote("Nabura na ang mga sulat mo. Nandito pa rin ang plano mo.");
  }

  if (gone) return <PatientGone />;

  if (page !== "pick") {
    return (
      <SettingsScreen title={page === "look" ? "Ito ang ibabahagi mo." : "Naibahagi na."} back={() => setPage("pick")}>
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
              Ibahagi kay Dra. Cruz
            </button>
          </>
        ) : (
          <>
            <p role="status" className="flex items-center gap-3 rounded-[28px] bg-white px-6 py-5 font-semibold">
              <Tick /> Makikita na ito ni Dra. Cruz.
            </p>
            <p className="mx-6 my-2">{NOT_SEEN}</p>
            <Link href={`/p/${patientKey}/today`} className="btn-main">
              Bumalik sa Ngayon
            </Link>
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
    <SettingsScreen title="Ano ang makikita ni Doc?" back={`/p/${patientKey}/today`}>
      <ul className="rounded-[28px] bg-white px-6 py-2">
        {groups.map(({ kind, name }) => (
          <Switch key={kind} name={name} on={pick[kind]} disabled={busy} flip={() => flip(kind)} />
        ))}
      </ul>
      <p className="mx-6 mt-2 mb-3">{NOT_SEEN}</p>

      <div className="rounded-[28px] bg-white px-6 py-2">
        <Link href={`/p/${patientKey}/reminders`} className={ROW}>
          Mga paalala
          <Icon name="right" />
        </Link>
        <button type="button" aria-expanded={more} onClick={() => setMore(!more)} className={ROW}>
          Iba pa
          <span className={more ? "rotate-180" : ""}>
            <Icon name="down" />
          </span>
        </button>
        {more && (
          <div className="pb-4">
            <p>Isang AI ang nagsusulat kapag nagsalita ka. Hindi sine-save ang boses.</p>
            {sure ? (
              <div role="group" aria-label="Burahin ang mga sulat ko" className="mt-3">
                <p className="font-semibold">Mabubura ang gamot, mood, tulog, nararamdaman at mga tanong mo, pati ang naibahagi mo na kay Doc.</p>
                <div className="mt-1 flex flex-wrap gap-x-5">
                  <button type="button" className="btn-text px-0 text-danger" disabled={busy} onClick={erase}>
                    Oo, burahin
                  </button>
                  <button type="button" className="btn-text px-0" onClick={() => setSure(false)}>
                    Huwag na lang
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn-text px-0 text-danger" onClick={() => setSure(true)}>
                Burahin ang mga sulat ko
              </button>
            )}
            <div className="flex flex-col items-start">
              {keys?.patientKey === patientKey && (
                <Link href={`/d/${keys.doctorKey}/summary`} className="btn-text px-0">
                  Buksan ang page ni Dra. Cruz
                </Link>
              )}
              <StartDemo label="Ulitin" className="btn-text px-0" />
            </div>
          </div>
        )}
      </div>

      <button type="button" className="btn-main mt-2" disabled={busy || !going.length} onClick={() => setPage("look")}>
        Tingnan at ibahagi
      </button>
      <p role="status" className="mx-6 text-[16px]">
        {note ?? (sharedAt ? `Huling ibinahagi: ${clock.format(sharedAt)}` : going.length ? "" : "Wala ka pang naisulat na maibabahagi. Magsimula sa Ngayon.")}
      </p>
    </SettingsScreen>
  );
}

const NOT_SEEN = (
  <>
    <strong>Hindi niya makikita ang usapan natin.</strong> Hindi rin niya ito agad mababasa, kaya kung kailangan mo ng tulong ngayon, pindutin ang Tulong.
  </>
);
