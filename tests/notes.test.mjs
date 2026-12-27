// Mika's notes page, as it is drawn. Start the site with an empty GROQ_API_KEY first, then run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

const SITE = process.env.SITE ?? "http://localhost:3000";

const send = async (path, body = {}) => {
  const answer = await fetch(SITE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: answer.status, body: await answer.json() };
};
/** Only the words on the screen, without the page's own code. */
const words = async (path) => {
  const html = await (await fetch(SITE + path)).text();
  return html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<!--.*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ");
};

test("the notes open with the visit, and the medicine's name waits for a tap", async () => {
  const { patientKey } = (await send("/api/demo")).body;
  const page = await words(`/p/${patientKey}/plan`);
  const order = ["What we talked about", "What we agreed", "Get help right away", "See who to call", "You asked", "For your visit on", "Approved by Dra. Cruz"];
  const places = order.map((title) => page.indexOf(title));
  assert.ok(places.every((at, i) => at > (places[i - 1] ?? -1)), JSON.stringify(places));
  assert.match(page, /Show medicine name/);
  assert.doesNotMatch(page, /sertraline|50 mg/i);
});

test("a question she writes for the next visit is kept, and the doctor doesn't see it yet", async () => {
  const { patientKey, doctorKey } = (await send("/api/demo")).body;
  const question = "Can I take it at night instead?";
  assert.equal((await send(`/api/p/${patientKey}/chat`, { action: "save", text: question })).body.kind, "saved");
  assert.ok((await words(`/p/${patientKey}/plan`)).includes(question));
  assert.ok(!JSON.stringify(await (await fetch(`${SITE}/api/d/${doctorKey}`)).json()).includes(question));
  assert.equal((await send(`/api/p/${patientKey}/chat`, { action: "save", text: "gusto ko nang mamatay" })).body.kind, "help");
});

test("a plan from a new consult shows the doctor's own sentences, and the first waits for a tap", async () => {
  const { patientKey, doctorKey } = (await send("/api/demo")).body;
  const mia = (body) => send(`/api/p/${patientKey}`, body);
  const doctor = (body) => send(`/api/d/${doctorKey}`, body);
  await mia({ action: "agree" });
  await doctor({ action: "agree" });
  await doctor({ action: "skip" });
  await doctor({ action: "wrapUp" });
  let view = await (await fetch(`${SITE}/api/p/${patientKey}`)).json();
  // Until the doctor approves, the notes are still the ones from the visit before.
  while (view.asking) view = (await mia({ action: "answer", id: view.asking.id, text: "Opo" })).body;
  assert.match(await words(`/p/${patientKey}/plan`), /What we talked about/);
  await doctor({ action: "approve" });

  const { plan } = await (await fetch(`${SITE}/api/p/${patientKey}/plan`)).json();
  const page = await words(`/p/${patientKey}/plan`);
  assert.doesNotMatch(page, /What we talked about/);
  const at = plan.medicine.indexOf(". ") + 1;
  assert.ok(!page.includes(plan.medicine.slice(0, at)), "the first sentence waits for a tap");
  for (const sentence of plan.medicine.slice(at + 1).split(/(?<=\.) (?=[A-Z])/)) if (!/Dra\.$/.test(sentence) && sentence !== "Cruz.") assert.ok(page.includes(sentence), sentence);
  assert.ok(page.includes(plan.help));
  assert.ok(page.includes(plan.visit));
});
