// Checks the locks through real requests. Start the site with an empty GROQ_API_KEY first, then run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

const SITE = process.env.SITE ?? "http://localhost:3000";

async function ask(path, body) {
  const answer = await fetch(SITE + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });
  return { status: answer.status, text: await answer.text() };
}

async function newConsult() {
  const { patientKey, doctorKey } = JSON.parse((await ask("/api/consult", {})).text);
  const mia = async (body) => ask(`/api/p/${patientKey}`, body);
  const doctor = async (body) => ask(`/api/d/${doctorKey}`, body);
  const answer = async (text) => {
    const { asking } = JSON.parse((await mia()).text);
    return mia({ action: "answer", id: asking.id, text });
  };
  return { patientKey, doctorKey, mia, doctor, answer, plan: () => ask(`/api/p/${patientKey}/plan`) };
}

const WAITING = { status: 403, text: '{"status":"waiting"}' };

test("Mia gets no plan at any stage before approval, then a copy that stays the same", async () => {
  const c = await newConsult();
  const steps = [
    () => c.mia({ action: "agree" }),
    () => c.doctor({ action: "agree" }),
    () => c.doctor({ action: "skip" }),
    () => c.doctor({ action: "wrapUp" }),
    () => c.answer("Opo"),
    () => c.answer("Opo"),
    () => c.answer("Opo"),
    () => c.doctor({ action: "edit", medicine: "SECRET-1", help: "SECRET-2", visit: "SECRET-3" }),
    () => c.doctor({ action: "repeat", part: "visit", text: "Dalawang linggo." }),
    () => c.answer("Opo"),
  ];
  assert.deepEqual(await c.plan(), WAITING);
  for (const step of steps) {
    assert.equal((await step()).status, 200);
    assert.deepEqual(await c.plan(), WAITING);
    assert.doesNotMatch((await c.mia()).text, /SECRET|"check"|"result"|"draft"|"suggestion"/);
  }

  assert.equal((await c.doctor({ action: "approve" })).status, 200);
  const first = await c.plan();
  assert.equal(first.status, 200);
  assert.match(first.text, /SECRET-1/);

  assert.equal((await c.doctor({ action: "approve" })).status, 409);
  assert.equal((await c.doctor({ action: "edit", medicine: "x", help: "x", visit: "x" })).status, 409);
  assert.equal((await c.doctor({ action: "repeat", part: "visit", text: "x" })).status, 409);
  assert.deepEqual(await c.plan(), first);
});

test("the doctor can't approve before Mia has explained the plan back", async () => {
  const c = await newConsult();
  const refused = async () => assert.equal((await c.doctor({ action: "approve" })).status, 409);
  await refused();
  await c.mia({ action: "agree" });
  await c.doctor({ action: "agree" });
  await refused();
  await c.doctor({ action: "skip" });
  await c.doctor({ action: "wrapUp" });
  await refused();
});

test("one side's key opens nothing on the other side", async () => {
  const c = await newConsult();
  for (const action of ["agree", "skip", "reply", "later", "wrapUp", "repeat", "edit", "approve"]) {
    assert.equal((await ask(`/api/d/${c.patientKey}`, { action })).status, 404);
  }
  for (const path of [`/api/d/${c.patientKey}`, `/d/${c.patientKey}`, `/api/p/${c.doctorKey}`, `/p/${c.doctorKey}`, `/api/p/${c.doctorKey}/plan`]) {
    assert.equal((await ask(path)).status, 404);
  }
  assert.ok(!(await c.mia()).text.includes(c.doctorKey));
  assert.ok(!(await c.doctor()).text.includes(c.patientKey));
});
