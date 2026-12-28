import { forgetKeys } from "./demoKeys";
import { forgetChat } from "./patient/keptChat";
import { forgetSeen } from "./seen";

/** Ends the log in, or deletes the account. False means the server could not do it. A full page load drops every page kept in this tab. */
export async function logOut({ forGood = false } = {}): Promise<boolean> {
  try {
    const answer = await (forGood ? fetch("/api/account", { method: "DELETE" }) : fetch("/api/logout", { method: "POST" }));
    if (!answer.ok) return false;
  } catch {
    return false;
  }
  forgetKeys();
  forgetChat();
  forgetSeen();
  window.location.replace(forGood ? "/" : "/login");
  return true;
}
