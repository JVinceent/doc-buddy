import { after } from "next/server";
import { type Body, badRequest, handle, ok, textFrom, unknownKey } from "@/lib/api";
import { sampleMode } from "@/lib/ai";
import { patientCan, patientView } from "@/lib/consult";
import { changeConsult, findConsult } from "@/lib/store";
import type { Consult } from "@/lib/types";
import { checkRound, writeDraft } from "@/lib/work";

const ACTIONS: Record<string, (c: Consult, now: number, body: Body) => void> = {
  start: (c) => patientCan.start(c),
  agree: (c, now) => patientCan.agree(c, now),
  decline: (c) => patientCan.decline(c),
  pause: (c, now) => patientCan.pause(c, now),
  resume: (c, now) => patientCan.resume(c, now),
  skip: (c, now) => patientCan.skip(c, now),
  wrapUp: (c, now) => patientCan.wrapUp(c, now),
  ask: (c, now, body) => patientCan.ask(c, now, textFrom(body)),
  unsure: (c, now, body) => patientCan.unsure(c, now, Number(body.note)),
  answer: (c, _now, body) => patientCan.answer(c, textFrom(body, "id"), textFrom(body)),
};

export async function GET(_request: Request, { params }: RouteContext<"/api/p/[key]">) {
  const consult = await findConsult("patient", (await params).key);
  return consult ? ok(patientView(consult)) : unknownKey();
}

export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]">) {
  const { key } = await params;
  if (!(await findConsult("patient", key))) return unknownKey();

  return handle(request, async (body) => {
    const name = String(body.action);
    if (!Object.hasOwn(ACTIONS, name)) return badRequest();
    const consult = await changeConsult("patient", key, (c) => ACTIONS[name](c, Date.now(), body));
    // One request checks the whole round, once Mika has given her last answer.
    if (name === "answer" && consult?.stage === "review" && !sampleMode()) after(() => checkRound(key));
    if (name === "wrapUp" && consult && !consult.draft) after(() => writeDraft(consult.doctorKey));
    return consult ? ok(patientView(consult)) : unknownKey();
  });
}
