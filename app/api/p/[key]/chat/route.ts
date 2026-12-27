import { answerFromPlan } from "@/lib/ai";
import { badRequest, handle, ok, textFrom, unknownKey, waiting } from "@/lib/api";
import { approvedPlan, patientCan } from "@/lib/consult";
import { dangerIn } from "@/lib/safety";
import { changeConsult, findConsult } from "@/lib/store";
import type { ChatReply } from "@/lib/types";
import { spendFrom } from "@/lib/work";

/** Chat reads the approved copy only, and the danger rules read Mika's words before anything else does. */
export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]/chat">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) return unknownKey();
  const approved = approvedPlan(consult);
  if (!approved) return waiting();

  return handle(request, async (body) => {
    const text = textFrom(body);
    const reply = (answer: ChatReply) => ok(answer);
    const about = dangerIn(text);
    if (about) return reply({ kind: "help", about });

    if (body.action === "ask") return reply(await answerFromPlan(approved, text, spendFrom("patient", key, "chat")));
    if (body.action === "save") {
      await changeConsult("patient", key, (c) => patientCan.save(c, text));
      return reply({ kind: "saved", says: `Naka-save na. Makikita ito ni ${approved.by} kapag ibinahagi mo.` });
    }
    return badRequest();
  });
}
