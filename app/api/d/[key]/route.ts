import { after } from "next/server";
import { type Body, badRequest, handle, ok, textFrom, unknownKey } from "@/lib/api";
import { doctorCan, doctorView, settleLate } from "@/lib/consult";
import { MAX_TEXT } from "@/lib/limits";
import { changeConsult, findConsult } from "@/lib/store";
import type { Consult } from "@/lib/types";
import { writeDraft } from "@/lib/work";

const ACTIONS: Record<string, (c: Consult, now: number, body: Body) => void> = {
  agree: (c) => doctorCan.agree(c),
  next: (c, _now, body) => doctorCan.next(c, Number(body.step)),
  reply: (c, _now, body) => doctorCan.reply(c, textFrom(body, "id"), textFrom(body)),
  later: (c, _now, body) => doctorCan.later(c, textFrom(body, "id")),
  wrapUp: (c, now) => doctorCan.wrapUp(c, now),
  repeat: (c, _now, body) => doctorCan.repeat(c, textFrom(body, "part"), textFrom(body)),
  moveOn: (c, _now, body) => doctorCan.moveOn(c, textFrom(body, "part")),
  edit: (c, _now, body) =>
    doctorCan.edit(
      c,
      {
        medicine: textFrom(body, "medicine"),
        help: textFrom(body, "help"),
        visit: textFrom(body, "visit"),
      },
      typeof body.talked === "string" ? body.talked.trim().slice(0, MAX_TEXT) : undefined,
    ),
  approve: (c, now) => doctorCan.approve(c, now),
};

export async function GET(_request: Request, { params }: RouteContext<"/api/d/[key]">) {
  const consult = await findConsult("doctor", (await params).key);
  return consult ? ok(doctorView(consult)) : unknownKey();
}

export async function POST(request: Request, { params }: RouteContext<"/api/d/[key]">) {
  const { key } = await params;
  if (!(await findConsult("doctor", key))) return unknownKey();

  return handle(request, async (body) => {
    const name = String(body.action);
    if (!Object.hasOwn(ACTIONS, name)) return badRequest();
    const consult = await changeConsult("doctor", key, (c) => {
      settleLate(c, Date.now());
      ACTIONS[name](c, Date.now(), body);
    });
    if (name === "wrapUp" && consult && !consult.draft) after(() => writeDraft(key));
    return consult ? ok(doctorView(consult)) : unknownKey();
  });
}
