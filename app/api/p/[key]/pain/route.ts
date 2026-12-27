import { badRequest, handle, ok, unknownKey, waiting } from "@/lib/api";
import { careCan } from "@/lib/care";
import { approvedPlan } from "@/lib/consult";
import { AREAS, SIGNS, SINCE, needsHelpNow } from "@/lib/pain";
import { changeConsult, findConsult } from "@/lib/store";

/** Saves one pain note. A strong or dangerous one is marked urgent. Mika still has to share it herself. */
export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]/pain">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) return unknownKey();
  if (!approvedPlan(consult)) return waiting();

  return handle(request, async ({ area: where, since: when, level: strength, sign: danger }) => {
    const area = AREAS.find((one) => one === where);
    const since = SINCE.find((one) => one === when) ?? null;
    const sign = SIGNS.find((one) => one === danger) ?? null;
    const level = typeof strength === "number" && Number.isInteger(strength) && strength >= 0 && strength <= 10 ? strength : null;
    if (!area || (danger != null && !sign) || (when != null && !since) || (strength != null && level === null)) return badRequest();
    const urgent = needsHelpNow({ area, level, sign });
    // Help now can open before the later questions. An ordinary note has all the answers.
    if (!urgent && (level === null || !since)) return badRequest();
    const saved = await changeConsult("patient", key, (c) => careCan.pain(c, Date.now(), { area, level, since, sign, urgent }));
    return saved ? ok({ kind: urgent ? "help" : "saved" }) : unknownKey();
  });
}
