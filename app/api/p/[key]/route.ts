import { after } from "next/server";
import { type Body, badRequest, handle, ok, textFrom, unknownKey } from "@/lib/api";
import { patientCan, patientView } from "@/lib/consult";
import { changeConsult, findConsult } from "@/lib/store";
import type { Consult } from "@/lib/types";
import { checkAnswer } from "@/lib/work";

const ACTIONS: Record<string, (c: Consult, body: Body) => void> = {
  start: (c) => patientCan.start(c),
  agree: (c) => patientCan.agree(c),
  decline: (c) => patientCan.decline(c),
  pause: (c) => patientCan.pause(c),
  resume: (c) => patientCan.resume(c),
  ask: (c, body) => patientCan.ask(c, textFrom(body)),
  answer: (c, body) => patientCan.answer(c, textFrom(body, "id"), textFrom(body)),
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
    const consult = await changeConsult("patient", key, (c) => ACTIONS[name](c, body));
    if (name === "answer" && consult?.answers.at(-1)?.check.result === "checking") after(() => checkAnswer(key));
    return consult ? ok(patientView(consult)) : unknownKey();
  });
}
