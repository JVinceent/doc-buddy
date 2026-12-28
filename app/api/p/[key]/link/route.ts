import { randomInt } from "node:crypto";
import { ok, unknownKey } from "@/lib/api";
import { linkCan, linkView } from "@/lib/consult";
import { changeConsult, findConsult } from "@/lib/store";

/** No 0, O, 1, I or L, which look alike. */
const LETTERS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("");

/** The code for a doctor on another device. It lasts ten minutes and works once. */
export async function GET(_request: Request, { params }: RouteContext<"/api/p/[key]/link">) {
  const consult = await findConsult("patient", (await params).key);
  return consult ? ok(linkView(consult)) : unknownKey();
}

export async function POST(_request: Request, { params }: RouteContext<"/api/p/[key]/link">) {
  const { key } = await params;
  if (!(await findConsult("patient", key))) return unknownKey();
  const consult = await changeConsult("patient", key, (c) => linkCan.make(c, newCode(), Date.now()));
  return consult ? ok(linkView(consult)) : unknownKey();
}
