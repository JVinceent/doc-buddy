import { accounts } from "@/lib/accounts";
import { ok, refused } from "@/lib/api";
import { endSession, readSession } from "@/lib/session";
import { removeOwned } from "@/lib/store";

/** Deletes the account of whoever is logged in, with everything saved for it. The notes go first, so none can be left behind. */
export async function DELETE() {
  const session = await readSession();
  if (session?.kind !== "account") return refused("logged out");
  await removeOwned(session.id);
  await accounts().remove(session.id);
  await endSession();
  return ok({});
}
