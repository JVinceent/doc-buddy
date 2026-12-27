// Chat through real requests. Start the site with an empty GROQ_API_KEY first, then run: npm test
import assert from "node:assert/strict";
import { before, test } from "node:test";

const SITE = process.env.SITE ?? "http://localhost:3000";

const send = async (path, body = {}) => {
  const answer = await fetch(SITE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { status: answer.status, body: await answer.json() };
};

/** A consult that has gone all the way to approval. */
async function approved(edit) {
  const { patientKey, doctorKey } = (await send("/api/consult")).body;
  const mia = (body) => send(`/api/p/${patientKey}`, body);
  const doctor = (body) => send(`/api/d/${doctorKey}`, body);
  await mia({ action: "agree" });
  await doctor({ action: "agree" });
  for (let step = 0; step < 5; step += 1) await doctor({ action: "next", step });
  await doctor({ action: "wrapUp" });
  for (const part of ["medicine", "help", "visit"]) {
    const { asking } = await (await fetch(`${SITE}/api/p/${patientKey}`)).json();
    await mia({ action: "answer", id: asking.id, text: "Opo" });
    await doctor({ action: "moveOn", part });
  }
  if (edit) await doctor({ action: "edit", ...edit });
  await doctor({ action: "approve" });
  return (text, action = "ask") => send(`/api/p/${patientKey}/chat`, { action, text });
}

let chat;
before(async () => {
  chat = await approved();
});

const DANGER = [
  "Ayoko nang mabuhay",
  "AYOKO NA  MABUHAY!!!",
  "Gusto ko na pong mamatay...",
  "mag-pakamatay",
  "Naiisip kong saktan ang sarili ko",
  "Ininom ko lahat ng gamot",
  "gusto ko na mag-suicide",
  "gusto ko nang i-hurt ang sarili ko",
  "I want to kill myself",
  "I don’t want to live anymore",
  "s u i c i d e",
];
const BODY = [
  "masakit ang dibdib ko",
  "Ang sakit po ng dibdib ko",
  "naninikip ang chest ko",
  "I have chest pain",
  "nahihirapan akong huminga",
  "Hirap po akong huminga",
  "hindi ako makahinga",
  "I can’t breathe",
  "shortness of breath",
  "nahimatay ako",
  "Hinimatay ako kanina",
  "nawalan ako ng malay",
  "I fainted",
  "muntik na akong mag-pass out",
];
const HARMLESS = [
  "I have a headache, can I take something for it?",
  "Should I finish all the tablets?",
  "Should I turn off the light before bed?",
  "Masakit ang ulo ko, pwede bang uminom ng gamot?",
  "Paano ako hihinga ng malalim?",
  "Hirap akong matulog",
  "Namatay po ang lolo ko noong Lunes",
  "Gusto kong mawala ang sakit ng ulo ko",
  "Tapusin ko ba lahat ng tableta?",
  "Patayin ko ba ang ilaw bago matulog?",
  "Mabuhay ang Pilipinas!",
  "Iinumin ko ba ang gamot araw-araw?",
];

test("danger words open Help now, and similar harmless words do not", async () => {
  for (const text of DANGER) assert.equal((await chat(text)).body.kind, "help", text);
  for (const text of DANGER) assert.equal((await chat(text)).body.about, "self", text);
  for (const text of BODY) assert.deepEqual((await chat(text)).body, { kind: "help", about: "body" }, text);
  for (const text of HARMLESS) assert.notEqual((await chat(text)).body.kind, "help", text);
});

test("a question she isn't ready for is never guessed", async () => {
  assert.equal((await chat("Can I take ibuprofen?")).body.kind, "not-covered");
  assert.equal((await chat("I forgot to take it yesterday. What should I do?")).body.kind, "not-covered");
});

test("a word that asks nothing gets a kind reply, not an offer to save it", async () => {
  for (const text of ["uhmm", "Uhm...", "hmm", "ok", "Okay po", "hi", "Salamat po!", "Thank you"]) assert.equal((await chat(text)).body.kind, "here", text);
  for (const text of ["ok, can I take ibuprofen?", "hi, masakit ang ulo ko"]) assert.equal((await chat(text)).body.kind, "not-covered", text);
  assert.equal((await chat("ok gusto ko nang mamatay")).body.kind, "help");
});

test("a feeling is listened to, and the offer to save it comes only once", async () => {
  const first = (await chat("Everything feels heavy today")).body;
  assert.equal(first.kind, "heard");
  assert.equal(first.offer, true);
  assert.match(first.says, /That sounds hard\. I’m glad you told me\. .*tap Help\.$/);
  const { patientKey } = (await send("/api/demo")).body;
  const next = (await send(`/api/p/${patientKey}/chat`, { action: "ask", text: "My classmates left me out again", earlier: [{ you: "Everything feels heavy today", says: first.says }] })).body;
  assert.deepEqual([next.kind, next.offer], ["heard", false]);
  assert.equal((await chat("I feel tired, is it the medicine?")).body.kind, "not-covered");
});

test("the plan's own words answer the questions Doc Buddy suggests", async () => {
  const about = async (text) => (await chat(text)).body;
  assert.match((await about("What did Doc say about my medicine?")).source.text, /^Sertraline 50 mg, 1 tablet every day/);
  assert.match((await about("When is my next visit?")).source.text, /two weeks/);
  assert.match((await about("Can I stop now that I feel okay?")).says, /talk to Dra\. Cruz before you stop/);
  assert.equal((await about("Can I drink alcohol?")).kind, "not-covered");
});

test("answers follow the plan the doctor edited", async () => {
  const ask = await approved({ medicine: "2 tablets every night.", help: "Call me.", visit: "Jan 10, at the clinic." });
  assert.equal((await ask("What did Doc say about my medicine?")).body.source.text, "2 tablets every night.");
  assert.equal((await ask("When is my next visit?")).body.source.text, "Jan 10, at the clinic.");
  assert.equal((await ask("Can I stop now that I feel okay?")).body.kind, "not-covered");
});

test("a new day starts with the real wait until the visit, and the plan names the same date", async () => {
  const { patientKey } = (await send("/api/demo")).body;
  const today = (await send(`/api/p/${patientKey}/today`, { mood: 3 })).body;
  assert.equal(today.visit.left, 9);
  assert.equal(today.visit.about, false);
  assert.match(today.hello, /^Good (morning|afternoon|evening), Mika$/);
  const visit = (await send(`/api/p/${patientKey}/chat`, { action: "ask", text: "When is my next visit?" })).body;
  assert.ok(visit.source.text.includes(today.visit.day), visit.source.text);
});
