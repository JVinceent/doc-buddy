import { badRequest, handle, ok, unknownKey, waiting } from "@/lib/api";
import { careCan } from "@/lib/care";
import { approvedPlan } from "@/lib/consult";
import { AREAS, SINCE, needsHelpNow } from "@/lib/pain";
import { changeConsult, findConsult } from "@/lib/store";

/** Saves one pain note. A strong or dangerous one opens Help now instead, and is not saved. */
export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]/pain">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) return unknownKey();
  if (!approvedPlan(consult)) return waiting();

  return handle(request, async ({ area: where, since: when, level, signs }) => {
    const area = AREAS.find((one) => one === where);
    const since = SINCE.find((one) => one === when);
    const known = typeof level === "number" && Number.isInteger(level) && level >= 0 && level <= 10;
    if (!area || !since || !known || typeof signs !== "boolean") return badRequest();
    if (needsHelpNow({ area, level, signs })) return ok({ kind: "help" });
    await changeConsult("patient", key, (c) => careCan.pain(c, Date.now(), { area, level, since }));
    return ok({ kind: "saved" });
  });
}
