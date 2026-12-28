import { handle, ok, refused, textFrom } from "@/lib/api";
import { linkCan } from "@/lib/consult";
import { readSession } from "@/lib/session";
import { changeConsult, findByCode } from "@/lib/store";
import { countTry, tooMany } from "@/lib/tries";

/** Dra. Cruz types the code from the patient's phone, and that consult opens for her too. Accounts are patients, so they can't join. */
export async function POST(request: Request) {
  if (tooMany(request, "join")) return refused("wait");
  return handle(request, async (body) => {
    const session = await readSession();
    if (session?.kind !== "demo") return refused("logged out");
    const code = textFrom(body, "code").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const found = code && (await findByCode(code));
    if (!found) {
      countTry(request, "join");
      return refused("wrong");
    }
    const joined = await changeConsult("doctor", found.doctorKey, (c) => linkCan.use(c, code, session.id, Date.now()));
    return joined ? ok({ doctorKey: joined.doctorKey }) : refused("wrong");
  });
}
