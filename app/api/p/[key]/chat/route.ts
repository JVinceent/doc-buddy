import { answerChat } from "@/lib/ai";
import { badRequest, handle, ok, textFrom, unknownKey, waiting } from "@/lib/api";
import { approvedPlan, patientCan } from "@/lib/consult";
import { MAX_TEXT } from "@/lib/limits";
import { dangerIn } from "@/lib/safety";
import { changeConsult, findConsult } from "@/lib/store";
import type { ChatReply, Heard } from "@/lib/types";
import { spendFrom } from "@/lib/work";

/** The last few things she shared, so Doc Buddy can follow the conversation. They come from her page, and are not saved. */
function earlierIn(value: unknown): Heard[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => typeof item?.you === "string" && typeof item?.says === "string")
    .slice(-4)
    .map(({ you, says }) => ({ you: you.slice(0, MAX_TEXT), says: says.slice(0, MAX_TEXT) }));
}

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

    if (body.action === "ask") return reply(await answerChat(approved, text, earlierIn(body.earlier), spendFrom("patient", key, "chat")));
    if (body.action === "save") {
      await changeConsult("patient", key, (c) => patientCan.save(c, text));
      return reply({ kind: "saved", says: `Saved. ${approved.by} will see it if you share it.` });
    }
    return badRequest();
  });
}
