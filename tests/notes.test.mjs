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

/** A new consult after the demo's earlier visit, up to the doctor's approval. */
async function visit(edit) {
  const { patientKey, doctorKey } = (await send("/api/demo")).body;
  const mia = (body) => send(`/api/p/${patientKey}`, body);
  const doctor = (body) => send(`/api/d/${doctorKey}`, body);
  await mia({ action: "agree" });
  await doctor({ action: "agree" });
  await doctor({ action: "skip" });
  await doctor({ action: "wrapUp" });
  let view = await (await fetch(`${SITE}/api/p/${patientKey}`)).json();
  while (view.asking) view = (await mia({ action: "answer", id: view.asking.id, text: "Opo" })).body;
  const before = await words(`/p/${patientKey}/plan`);
  if (edit) assert.equal((await doctor({ action: "edit", help: "Call me if you feel worse.", visit: "Friday.", ...edit })).status, 200);
  await doctor({ action: "approve" });
  return { before, page: await words(`/p/${patientKey}/plan`) };
}

test("a new consult gives notes in the same layout, once the doctor approves them", async () => {
  const { before, page } = await visit();
  // Until then she reads the notes from the visit before.
  assert.match(before, /Show medicine name/);
  const order = ["What we talked about", "What we agreed", "Take 1 tablet Every day, after breakfast", "Keep taking it Even when you feel okay", "Do not stop taking it Without talking to Dra. Cruz", "Get help right away If you feel worse, or think about hurting yourself", "See who to call", "For your next visit"];
  const places = order.map((title) => page.indexOf(title));
  assert.ok(places.every((at, i) => at > (places[i - 1] ?? -1)), `${JSON.stringify(places)} ${page}`);
});

test("the doctor can change the recap or leave it out", async () => {
  assert.match((await visit({ medicine: "Rest.", talked: "You talked about sleep." })).page, /What we talked about You talked about sleep\./);
  assert.doesNotMatch((await visit({ medicine: "Rest.", talked: "" })).page, /What we talked about/);
});

test("a sentence is split only when half of it can't mislead her, and a medicine's name always waits", async () => {
  const named = (await visit({ medicine: "Sertraline 50 mg, 1 tablet every morning. Stop taking it if you get a rash." })).page;
  assert.match(named, /Take 1 tablet Every morning Show medicine name/);
  assert.doesNotMatch(named, /sertraline/i);
  assert.match(named, /Stop taking it if you get a rash\./);
  assert.match(named, /When to get help Call me if you feel worse\./);
  for (const medicine of ["Stop sertraline 50 mg, 1 tablet every morning.", "1 tablet only if you can’t sleep.", "Lower escitalopram to 5 mg."]) {
    const { page } = await visit({ medicine });
    assert.match(page, /Your medicine Show details/, medicine);
    assert.doesNotMatch(page, /Take 1 tablet|sertraline|escitalopram/i, medicine);
  }
});

test("in the call, a note shows only once the doctor has said something for the plan", async () => {
  const { patientKey, doctorKey } = (await send("/api/demo")).body;
  await send(`/api/p/${patientKey}`, { action: "agree" });
  await send(`/api/d/${doctorKey}`, { action: "agree" });
  const call = async () => (await (await fetch(`${SITE}/api/p/${patientKey}`)).json()).call;
  const start = await call();
  assert.ok(start.caption);
  assert.deepEqual(start.notes, []);
  await send(`/api/d/${doctorKey}`, { action: "skip" });
  assert.deepEqual(
    (await call()).notes.map(({ say }) => say),
    ["Take 1 tablet", "Keep taking it", "Do not stop taking it", "Get help right away", "Next video call"],
  );
});

test("one tap asks the doctor to explain a note again, and only a note she has seen", async () => {
  const { patientKey, doctorKey } = (await send("/api/demo")).body;
  const mia = (body) => send(`/api/p/${patientKey}`, body);
  const doctor = (body) => send(`/api/d/${doctorKey}`, body);
  await mia({ action: "agree" });
  await doctor({ action: "agree" });
  assert.equal((await mia({ action: "unsure", note: 0 })).status, 409);
  await doctor({ action: "skip" });
  for (const note of [5, -1, 0.5, "x", undefined]) assert.equal((await mia({ action: "unsure", note })).status, 409);

  assert.equal((await mia({ action: "unsure", note: 3 })).status, 200);
  const { openQuestion } = await (await fetch(`${SITE}/api/d/${doctorKey}`)).json();
  assert.equal(openQuestion.unsure, "Get help right away if you feel worse, or think about hurting yourself.");
  assert.ok(openQuestion.sampleAnswer);
  // The words are the doctor's own, so they are no sign of danger.
  assert.equal(openQuestion.danger, false);
  // Doc Buddy waits while the doctor explains.
  assert.equal((await mia({ action: "wrapUp" })).status, 409);
  await doctor({ action: "reply", id: openQuestion.id, text: "Tell someone right away." });
  const next = (await mia({ action: "wrapUp" })).body;
  assert.equal(next.stage, "explain");
  assert.equal(next.call, null);
  assert.match(next.asking.opening, /in your own words/);
});
