import { badRequest, handle, ok, unknownKey, waiting } from "@/lib/api";
import { careCan } from "@/lib/care";
import { approvedPlan } from "@/lib/consult";
import { changeConsult, findConsult } from "@/lib/store";

/**
 * Copies what Mika picked to the doctor's side. Nothing else she notes down ever goes there.
 * `keep` only saves her switches and takes back what she turned off. `erase` deletes her notes.
 */
export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]/share">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) return unknownKey();
  if (!approvedPlan(consult)) return waiting();

  return handle(request, async ({ doses, moods, pains, questions, keep, erase }) => {
    if (erase === true) return (await changeConsult("patient", key, careCan.erase)) ? ok({ shared: false }) : unknownKey();
    if (typeof doses !== "boolean" || typeof moods !== "boolean" || typeof pains !== "boolean" || typeof questions !== "boolean") return badRequest();
    const changed = await changeConsult("patient", key, (c) => careCan[keep === true ? "choose" : "share"](c, Date.now(), { doses, moods, pains, questions }));
    return changed ? ok({ shared: changed.shared !== null }) : unknownKey();
  });
}
