// The "Opo" moment, through real requests. Start the site with an empty GROQ_API_KEY first, then run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

const SITE = process.env.SITE ?? "http://localhost:3000";

async function consult() {
  const at = async (path, body) => {
    const answer = await fetch(SITE + path, body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { status: answer.status, view: await answer.json() };
  };
  const { patientKey, doctorKey } = (await at("/api/demo", {})).view;
  const mia = (body) => at(`/api/p/${patientKey}`, body);
  const doctor = (body) => at(`/api/d/${doctorKey}`, body);
  await mia({ action: "agree" });
  await doctor({ action: "agree" });
  const answer = async (text) => mia({ action: "answer", id: (await mia()).view.asking.id, text });
  const toQuestions = async () => {
    for (let step = 0; step < 5; step += 1) await doctor({ action: "next", step });
    return doctor({ action: "wrapUp" });
  };
  return { mia, doctor, answer, toQuestions };
}

test("the doctor sets the pace, and only she sees what is said and written down", async () => {
  const { mia, doctor } = await consult();
  assert.deepEqual((await doctor()).view.call.notes, []);
  assert.equal((await doctor({ action: "wrapUp" })).status, 409);
  assert.equal((await doctor({ action: "next", step: 0 })).view.call.step, 1);
  // A double tap changes nothing.
  assert.equal((await doctor({ action: "next", step: 0 })).status, 409);
  await mia({ action: "pause" });
  assert.equal((await doctor({ action: "next", step: 1 })).status, 409);
  await mia({ action: "resume" });
  await doctor({ action: "next", step: 1 });
  const { call } = (await doctor({ action: "next", step: 2 })).view;
  assert.deepEqual(call.notes.map(({ say }) => say), ["Sertraline 50 mg", "Keep taking it", "Do not stop taking it"]);
  assert.doesNotMatch(JSON.stringify((await mia()).view), /sertraline|tablet|breakfast|hurt|dead/i);
  await doctor({ action: "next", step: 3 });
  const last = (await doctor({ action: "next", step: 4 })).view.call;
  assert.deepEqual([last.mia, last.done], ["Opo, Doc.", true]);
  assert.equal((await mia({ action: "wrapUp" })).status, 400);
});

test("a mix-up stops at once, and goes on when Mika explains it clearly", async () => {
  const { mia, doctor, answer, toQuestions } = await consult();
  await toQuestions();
  assert.equal((await answer("Hanggang maging okay ako. Tapos ititigil ko na.")).view.asking, null);
  const { view } = await doctor();
  assert.deepEqual([view.stage, view.asking, view.answered], ["explain", "medicine", true]);
  const [item] = view.review;
  assert.equal(item.check.title, "Mika plans to stop the medicine once it works.");
  assert.equal(item.said, "Keep taking it even when you feel okay.");
  await doctor({ action: "repeat", part: "medicine", text: item.check.suggestion });
  assert.deepEqual((await mia()).view.doctorSays, [item.check.suggestion]);
  await answer("Itutuloy ko kahit okay na ako. Itatanong ko muna sa inyo bago itigil.");
  const after = (await doctor()).view;
  assert.deepEqual([after.asking, after.answered], ["help", false]);
  assert.match(after.review[0].before, /ititigil ko na/);
  await answer("If I feel worse, or if I think about hurting myself.");
  await answer("After two weeks, at 4 PM, on a video call.");
  assert.equal((await doctor()).view.stage, "review");
  assert.equal((await doctor({ action: "approve" })).view.stage, "approved");
});

test("only saying yes never counts, and asking again is still a first try", async () => {
  const { doctor, answer, toQuestions } = await consult();
  await toQuestions();
  for (const yes of ["Opo.", "Opo Doc, naiintindihan ko po.", "Yes, Doc. Thank you po."]) {
    await answer(yes);
    const { check } = (await doctor()).view.review[0];
    assert.equal(check.result, "repeat", yes);
    assert.match(check.title, /^Mika only said “/);
    assert.equal((await doctor({ action: "repeat", part: "help", text: "x" })).status, 409);
    await doctor({ action: "repeat", part: "medicine", text: check.suggestion });
  }
  await answer("Hanggang maging okay ako. Tapos ititigil ko na.");
  assert.equal((await doctor()).view.review[0].check.title, "Mika plans to stop the medicine once it works.");
});

test("the doctor's Home shows today's visit, follows the consult, and opens only with her key", async () => {
  const { patientKey, doctorKey } = await (await fetch(`${SITE}/api/demo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })).json();
  const page = async (key) => {
    const answer = await fetch(`${SITE}/d/${key}/home`);
    return { status: answer.status, html: await answer.text() };
  };
  const post = (path, body) => fetch(SITE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const before = (await page(doctorKey)).html;
  for (const words of ["Dra. Cruz", "Start consult", "Log out", "See the full summary"]) assert.ok(before.includes(words), words);
  await post(`/api/p/${patientKey}`, { action: "agree" });
  await post(`/api/d/${doctorKey}`, { action: "agree" });
  assert.ok((await page(doctorKey)).html.includes("Continue the consult"));
  assert.ok(!(await page(patientKey)).html.includes("Start consult"));
});

test("the doctor can open Mika's last 14 days at every step of the consult", async () => {
  const { patientKey, doctorKey } = await (await fetch(`${SITE}/api/demo`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" })).json();
  const post = (path, body) => fetch(SITE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const offered = async (when) => assert.ok((await (await fetch(`${SITE}/d/${doctorKey}`)).text()).includes("Mika’s last 14 days</button>"), when);
  await offered("before the call");
  await post(`/api/p/${patientKey}`, { action: "agree" });
  await post(`/api/d/${doctorKey}`, { action: "agree" });
  await offered("in the call");
  for (let step = 0; step < 5; step += 1) await post(`/api/d/${doctorKey}`, { action: "next", step });
  await post(`/api/d/${doctorKey}`, { action: "wrapUp" });
  await offered("while Mika explains");
  for (const part of ["medicine", "help", "visit"]) {
    const { asking } = await (await fetch(`${SITE}/api/p/${patientKey}`)).json();
    await post(`/api/p/${patientKey}`, { action: "answer", id: asking.id, text: "Opo" });
    await post(`/api/d/${doctorKey}`, { action: "moveOn", part });
  }
  await offered("before approving");
});
