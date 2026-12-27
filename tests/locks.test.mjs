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
  /** The whole call, up to the three questions. */
  const call = async () => {
    await mia({ action: "agree" });
    await doctor({ action: "agree" });
    for (let step = 0; step < 5; step += 1) await doctor({ action: "next", step });
    return doctor({ action: "wrapUp" });
  };
  /** Mika only says "Opo" and the doctor settles each part with her. */
  const settle = async () => {
    for (const part of ["medicine", "help", "visit"]) {
      await answer("Opo");
      await doctor({ action: "moveOn", part });
    }
  };
  return { patientKey, doctorKey, mia, doctor, answer, call, settle, plan: () => ask(`/api/p/${patientKey}/plan`) };
}

const WAITING = { status: 403, text: '{"status":"waiting"}' };

test("Mika gets no plan at any stage before approval, then a copy that stays the same", async () => {
  const c = await newConsult();
  const steps = [
    () => c.mia({ action: "agree" }),
    () => c.doctor({ action: "agree" }),
    ...[0, 1, 2, 3, 4].map((step) => () => c.doctor({ action: "next", step })),
    () => c.doctor({ action: "wrapUp" }),
    () => c.answer("Opo"),
    () => c.doctor({ action: "repeat", part: "medicine", text: "Araw-araw." }),
    () => c.answer("Opo"),
    () => c.doctor({ action: "moveOn", part: "medicine" }),
    () => c.answer("Opo"),
    () => c.doctor({ action: "moveOn", part: "help" }),
    () => c.answer("Opo"),
    () => c.doctor({ action: "moveOn", part: "visit" }),
    () => c.doctor({ action: "edit", medicine: "SECRET-1", help: "SECRET-2", visit: "SECRET-3" }),
  ];
  assert.deepEqual(await c.plan(), WAITING);
  for (const step of steps) {
    assert.equal((await step()).status, 200);
    assert.deepEqual(await c.plan(), WAITING);
    assert.doesNotMatch((await c.mia()).text, /SECRET|"check"|"result"|"draft"|"suggestion"|"notes"|Take 1 tablet|after breakfast/);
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

test("the doctor can't approve before Mika has explained the plan back", async () => {
  const c = await newConsult();
  const refused = async () => assert.equal((await c.doctor({ action: "approve" })).status, 409);
  await refused();
  await c.call();
  await refused();
  await c.answer("Opo");
  await refused();
});

test("one side's key opens nothing on the other side", async () => {
  const c = await newConsult();
  for (const action of ["agree", "next", "reply", "later", "wrapUp", "repeat", "moveOn", "edit", "approve"]) {
    assert.equal((await ask(`/api/d/${c.patientKey}`, { action })).status, 404);
  }
  for (const path of [`/api/d/${c.patientKey}`, `/d/${c.patientKey}`, `/api/p/${c.doctorKey}`, `/p/${c.doctorKey}`, `/api/p/${c.doctorKey}/plan`]) {
    assert.equal((await ask(path)).status, 404);
  }
  assert.ok(!(await c.mia()).text.includes(c.doctorKey));
  assert.ok(!(await c.doctor()).text.includes(c.patientKey));
});

test("Mika's notes wait for approval, and the doctor sees only what she shares", async () => {
  const c = await newConsult();
  const note = (page, body) => ask(`/api/p/${c.patientKey}/${page}`, body);
  const pick = (on) => ({ doses: false, moods: false, pains: false, questions: false, ...on });
  const pain = { area: "belly", level: 3, since: "today", sign: null };
  for (const [page, body] of [["today", { mood: 2 }], ["pain", pain], ["share", pick({ moods: true })]]) {
    assert.deepEqual(await note(page, body), WAITING);
  }

  await c.call();
  await c.settle();
  await c.doctor({ action: "approve" });

  await note("today", { mood: 2, dose: "taken" });
  await note("pain", pain);
  await note("chat", { action: "save", text: "PRIVATE-QUESTION" });
  const seen = async () => (await c.doctor()).text;
  assert.match(await seen(), /"shared":null/);
  assert.doesNotMatch(await seen(), /PRIVATE-QUESTION|belly/);

  await note("share", pick({ moods: true }));
  assert.deepEqual(JSON.parse(await seen()).shared.moods.map((one) => one.level), [2]);
  assert.match(await seen(), /"doses":null,"moods":\[.*\],"pains":null,"questions":null/);
  await note("share", pick({}));
  assert.match(await seen(), /"shared":null/);
});

test("a strong or dangerous pain opens Help now, and reaches the doctor first once Mika shares it", async () => {
  const c = await newConsult();
  await c.call();
  await c.settle();
  await c.doctor({ action: "approve" });
  const pain = async (body) => JSON.parse((await ask(`/api/p/${c.patientKey}/pain`, { area: "head", level: 2, since: "now", sign: null, ...body })).text).kind;
  assert.equal(await pain({}), "saved");
  assert.equal(await pain({ area: "chest", level: null, since: null }), "help");
  assert.equal(await pain({ level: 8, since: null }), "help");
  assert.equal(await pain({ sign: "breath" }), "help");
  assert.equal(await pain({ level: null }), undefined);

  assert.match((await c.doctor()).text, /"shared":null/);
  await ask(`/api/p/${c.patientKey}/share`, { doses: false, moods: false, pains: true, questions: false });
  const { pains } = JSON.parse((await c.doctor()).text).shared;
  assert.deepEqual(pains.map((one) => [one.area, one.urgent]), [["chest", true], ["head", true], ["head", true], ["head", false]]);
});

test("a body emergency in the call goes to the doctor, and Mika stays in the call", async () => {
  const c = await newConsult();
  await c.mia({ action: "agree" });
  await c.doctor({ action: "agree" });
  await c.mia({ action: "ask", text: "Doc, nahihirapan akong huminga" });
  const mia = JSON.parse((await c.mia()).text);
  assert.equal(mia.stage, "call");
  assert.equal(JSON.parse((await c.doctor()).text).openQuestion.danger, true);
});

test("her switches take back what she shared, and erasing clears her notes on both sides", async () => {
  const c = await newConsult();
  const note = async (page, body) => ask(`/api/p/${c.patientKey}/${page}`, body);
  const all = { doses: true, moods: true, pains: true, questions: true };
  assert.deepEqual(await note("reminders", { dose: true, mood: true, hide: true }), WAITING);

  await c.call();
  await c.settle();
  await c.doctor({ action: "approve" });
  const shared = async () => JSON.parse((await c.doctor()).text).shared;

  assert.equal((await note("today", { sleep: 4 })).status, 400);
  await note("today", { dose: "taken", mood: 4, sleep: 2 });
  await note("share", { ...all, keep: true });
  assert.equal(await shared(), null, "switches alone send nothing");
  await note("share", all);
  assert.equal((await shared()).sleeps[0].hours, 2);

  await note("share", { ...all, moods: false, keep: true });
  const left = await shared();
  assert.deepEqual([left.moods, left.sleeps, left.doses.length], [null, null, 1]);

  assert.equal(JSON.parse((await note("reminders", { dose: true, mood: true, hide: true })).text).hide, true);
  assert.equal(JSON.parse((await note("today", { mood: 3 })).text).medicine, null, "hidden medicine never reaches Today");

  await note("share", { erase: true });
  assert.equal(await shared(), null);
  const today = JSON.parse((await note("today", { mood: 3 })).text);
  assert.deepEqual([today.dose, today.sleep], [null, null]);
  assert.equal((await c.plan()).status, 200, "the plan stays");
});
