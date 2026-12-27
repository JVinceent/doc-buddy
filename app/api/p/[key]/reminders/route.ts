import { badRequest, handle, ok, unknownKey, waiting } from "@/lib/api";
import { careCan, remindersOf } from "@/lib/care";
import { approvedPlan } from "@/lib/consult";
import { changeConsult, findConsult } from "@/lib/store";

/** What Today shows. Nothing is ever sent to her phone. */
export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]/reminders">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) return unknownKey();
  if (!approvedPlan(consult)) return waiting();

  return handle(request, async ({ dose, mood, hide }) => {
    if (typeof dose !== "boolean" || typeof mood !== "boolean" || typeof hide !== "boolean") return badRequest();
    const changed = await changeConsult("patient", key, (c) => careCan.remind(c, { dose, mood, hide }));
    return changed ? ok(remindersOf(changed)) : unknownKey();
  });
}
