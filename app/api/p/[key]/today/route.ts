import { badRequest, handle, ok, unknownKey, waiting } from "@/lib/api";
import { careCan, todayView } from "@/lib/care";
import { changeConsult, findConsult } from "@/lib/store";

/** Mika's notes for today. Before approval this sends nothing but "waiting". */
export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]/today">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) return unknownKey();
  if (!todayView(consult)) return waiting();

  return handle(request, async ({ dose, mood, sleep }) => {
    const isDose = dose === "taken" || dose === "later" || dose === null;
    const isMood = typeof mood === "number" && Number.isInteger(mood) && mood >= 1 && mood <= 5;
    const isSleep = sleep === 1 || sleep === 2 || sleep === 3;
    if (!isDose && !isMood && !isSleep) return badRequest();
    const changed = await changeConsult("patient", key, (c) => {
      if (isDose) careCan.dose(c, Date.now(), dose);
      if (isMood) careCan.mood(c, Date.now(), mood);
      if (isSleep) careCan.sleep(c, Date.now(), sleep);
    });
    return changed ? ok(todayView(changed)) : unknownKey();
  });
}
