import { canHear, sampleMode, writeDown } from "@/lib/ai";
import { badRequest, notNow, ok, unknownKey } from "@/lib/api";
import { canSpeak } from "@/lib/consult";
import { MAX_TEXT, MAX_VOICE_BYTES } from "@/lib/limits";
import { findConsult } from "@/lib/store";
import { spendFrom } from "@/lib/work";

/** Turns Mika's voice into text for her to check. The recording is never saved or logged. */
export async function POST(request: Request, { params }: RouteContext<"/api/p/[key]/voice">) {
  const { key } = await params;
  const consult = await findConsult("patient", key);
  if (!consult) return unknownKey();
  if (sampleMode() || !canSpeak(consult)) return notNow();

  const type = request.headers.get("content-type")?.split(";")[0] ?? "";
  if (!canHear(type) || Number(request.headers.get("content-length")) > MAX_VOICE_BYTES) return badRequest();
  const sound = await request.blob();
  if (!sound.size || sound.size > MAX_VOICE_BYTES) return badRequest();

  const text = await writeDown(sound, type, spendFrom("patient", key, "speech"));
  return ok({ text: text?.slice(0, MAX_TEXT) ?? null });
}
