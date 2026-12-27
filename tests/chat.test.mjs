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
  await doctor({ action: "skip" });
  await doctor({ action: "wrapUp" });
  let view = await (await fetch(`${SITE}/api/p/${patientKey}`)).json();
  while (view.asking) view = (await mia({ action: "answer", id: view.asking.id, text: "Opo" })).body;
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
  assert.equal((await chat("Pwede ba akong uminom ng ibuprofen?")).body.kind, "not-covered");
  assert.equal((await chat("Nakalimutan kong uminom kahapon. Ano ang gagawin ko?")).body.kind, "not-covered");
});

test("answers follow the plan the doctor edited", async () => {
  const ask = await approved({ medicine: "2 tableta tuwing gabi.", help: "Tawagan mo ako.", visit: "Enero 10, sa klinika." });
  assert.equal((await ask("Ano nga ulit ang sabi ni Doc sa gamot?")).body.source.text, "2 tableta tuwing gabi.");
  assert.equal((await ask("Kailan ang balik ko?")).body.source.text, "Enero 10, sa klinika.");
  assert.equal((await ask("Pwede na ba akong tumigil kasi okay na ako?")).body.kind, "not-covered");
});
