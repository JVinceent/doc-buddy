// Accounts, log in and linked devices, through real requests. Start the site with an empty GROQ_API_KEY and no Supabase settings, then run: npm test
import assert from "node:assert/strict";
import { test } from "node:test";

const SITE = process.env.SITE ?? "http://localhost:3000";
let visitors = 0;

/** One browser: it keeps its own cookie. Each has its own address, so the limits on tries don't mix. */
function browser() {
  const from = `10.0.0.${(visitors += 1)}`;
  const me = { cookie: "" };
  me.ask = async (path, body, method = body ? "POST" : "GET") => {
    const answer = await fetch(SITE + path, {
      method,
      redirect: "manual",
      headers: { "Content-Type": "application/json", "x-forwarded-for": from, ...(me.cookie && { cookie: me.cookie }) },
      body: body && JSON.stringify(body),
    });
    me.set = answer.headers.getSetCookie()[0] ?? null;
    if (me.set) me.cookie = me.set.split(";")[0];
    const text = await answer.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {}
    return { status: answer.status, text, json };
  };
  return me;
}

const PASSWORD = "isang mahabang password";
const newEmail = () => `test-${Date.now()}-${Math.round(Math.random() * 1e9)}@example.com`;

async function person(name = "Ana") {
  const me = browser();
  const email = newEmail();
  const answer = await me.ask("/api/sign-up", { name, email, password: PASSWORD });
  assert.equal(answer.status, 200, answer.text);
  return { me, email, ...answer.json };
}

test("someone signs up, sees their own name, and finds their notes again after logging out", async () => {
  const { me, email, patientKey } = await person();
  assert.match(me.set, /HttpOnly/i);
  assert.match(me.set, /SameSite=lax/i);
  const home = await me.ask(`/p/${patientKey}/today`);
  assert.equal(home.status, 200);
  assert.match(home.text, />Ana<\/span><\/h1>/);
  assert.doesNotMatch(home.text, /Mika/);
  assert.equal((await me.ask(`/api/p/${patientKey}/chat`, { action: "save", text: "Can I take it at night?" })).json.kind, "saved");

  await me.ask("/api/logout", {});
  assert.equal((await me.ask(`/api/p/${patientKey}`)).status, 404);

  const phone = browser();
  const again = await phone.ask("/api/login", { email: ` ${email.toUpperCase()} `, password: PASSWORD });
  assert.equal(again.json.patientKey, patientKey);
  assert.match((await phone.ask(`/p/${patientKey}/plan`)).text, /Can I take it at night\?/);
});

test("a taken email, a wrong password and a bad form are refused", async () => {
  const { email } = await person();
  const me = browser();
  assert.equal((await me.ask("/api/sign-up", { name: "Ben", email, password: PASSWORD })).status, 409);
  assert.equal((await me.ask("/api/sign-up", { name: "Ben", email: "mika@gmail.com", password: PASSWORD })).status, 409);
  for (const bad of [{ name: "" }, { name: "<b>" }, { name: "x".repeat(21) }, { email: "ben" }, { password: "short" }, { password: "x".repeat(73) }, { email: 5 }]) {
    assert.equal((await me.ask("/api/sign-up", { name: "Ben", email: newEmail(), password: PASSWORD, ...bad })).status, 400, JSON.stringify(bad));
  }
  assert.equal((await me.ask("/api/login", { email, password: "not the password" })).status, 401);
  assert.equal((await me.ask("/api/login", { email: "mika@gmail.com", password: "wrong" })).status, 401);
  assert.equal((await me.ask("/api/login", { email: newEmail(), password: PASSWORD })).status, 401);
  assert.equal(me.cookie, "");
});

test("nobody else can open a person's pages or routes, even with the address", async () => {
  const { me, patientKey, doctorKey } = await person();
  const other = (await person("Ben")).me;
  const doctor = browser();
  await doctor.ask("/api/login", { email: "dra.cruz@gmail.com", password: "docbuddy" });
  const changed = browser();
  const [text, mark] = me.cookie.split("=")[1].split(".");
  const session = JSON.parse(Buffer.from(text, "base64url"));
  changed.cookie = `doc-buddy-session=${Buffer.from(JSON.stringify({ ...session, until: session.until + 1 })).toString("base64url")}.${mark}`;

  for (const stranger of [browser(), other, doctor, changed]) {
    for (const path of ["", "/plan", "/link"]) assert.equal((await stranger.ask(`/api/p/${patientKey}${path}`)).status, 404, path);
    assert.equal((await stranger.ask(`/api/d/${doctorKey}`)).status, 404);
    const posts = { "": { action: "start" }, "/chat": { action: "save", text: "x" }, "/today": { mood: 3 }, "/share": { erase: true }, "/reminders": { dose: true, mood: true, hide: true }, "/pain": { area: "head", level: 1 }, "/link": {} };
    for (const [path, body] of Object.entries(posts)) assert.equal((await stranger.ask(`/api/p/${patientKey}${path}`, body)).status, 404, path);
    assert.equal((await stranger.ask(`/api/d/${doctorKey}`, { action: "agree" })).status, 404);
    for (const page of ["today", "plan", "share", "chat", "talk", "link", "pain", "reminders"]) {
      const shown = (await stranger.ask(`/p/${patientKey}/${page}`)).text;
      assert.doesNotMatch(shown, /\bAna\b/, page);
      assert.match(shown, /no longer here/, page);
    }
    for (const page of ["", "/home", "/summary"]) assert.doesNotMatch((await stranger.ask(`/d/${doctorKey}${page}`)).text, /\bAna\b/, page);
  }
  assert.equal((await me.ask(`/api/p/${patientKey}`)).status, 200);
});

test("a code brings in the doctor from another device, once", async () => {
  const { me, patientKey, doctorKey } = await person();
  const { code } = (await me.ask(`/api/p/${patientKey}/link`, {})).json;
  assert.match(code, /^[A-HJKMNP-Z2-9]{6}$/);

  const doctor = browser();
  assert.equal((await doctor.ask("/api/join", { code })).status, 401);
  await doctor.ask("/api/login", { email: "dra.cruz@gmail.com", password: "docbuddy" });
  assert.equal((await doctor.ask("/api/join", { code: "AAAAAA" })).status, 401);
  assert.equal((await me.ask("/api/join", { code })).status, 401);
  const joined = await doctor.ask("/api/join", { code: `${code.slice(0, 3).toLowerCase()} ${code.slice(3)}` });
  assert.equal(joined.json.doctorKey, doctorKey);
  assert.deepEqual((await me.ask(`/api/p/${patientKey}/link`)).json, { code: null, joined: true, nextInMs: null });
  assert.match((await doctor.ask(`/d/${doctorKey}/home`)).text, /Ana/);

  // Both now move the same consult, and the doctor still can't open the patient's side.
  await me.ask(`/api/p/${patientKey}`, { action: "agree" });
  const view = (await doctor.ask(`/api/d/${doctorKey}`, { action: "agree" })).json;
  assert.equal(view.stage, "call");
  assert.match(view.call.doctor, /^Hi Ana,/);
  assert.equal((await doctor.ask(`/api/p/${patientKey}`)).status, 404);

  const second = browser();
  await second.ask("/api/login", { email: "dra.cruz@gmail.com", password: "docbuddy" });
  assert.equal((await second.ask("/api/join", { code })).status, 401);
  assert.equal((await second.ask(`/api/d/${doctorKey}`)).status, 404);
  // A new code also ends what the first doctor could open.
  await me.ask(`/api/p/${patientKey}/link`, {});
  assert.equal((await doctor.ask(`/api/d/${doctorKey}`)).status, 404);
});

test("the doctor's page says the person's name in a mix-up too", async () => {
  const { me, patientKey, doctorKey } = await person();
  const mia = (body) => me.ask(`/api/p/${patientKey}`, body);
  const doctor = (body) => me.ask(`/api/d/${doctorKey}`, body);
  await mia({ action: "agree" });
  await doctor({ action: "agree" });
  for (let step = 0; step < 5; step += 1) await doctor({ action: "next", step });
  await doctor({ action: "wrapUp" });
  await mia({ action: "answer", id: (await mia()).json.asking.id, text: "I stop when I feel okay" });
  assert.equal((await doctor()).json.review[0].check.title, "Ana plans to stop the medicine once it works.");
});

test("Mika and Dra. Cruz log in to a demo of their own each time", async () => {
  const one = browser();
  const mika = (await one.ask("/api/login", { email: "mika@gmail.com", password: "docbuddy" })).json;
  assert.equal(mika.as, "mia");
  const cruz = (await one.ask("/api/login", { email: "dra.cruz@gmail.com", password: "docbuddy" })).json;
  assert.equal(cruz.as, "doctor");
  assert.notEqual(mika.patientKey, cruz.patientKey);
  // Two tabs of one browser both stay open. Another visitor sees neither.
  assert.equal((await one.ask(`/api/p/${mika.patientKey}`)).status, 200);
  assert.equal((await one.ask(`/api/d/${cruz.doctorKey}`)).status, 200);
  const two = browser();
  await two.ask("/api/login", { email: "mika@gmail.com", password: "docbuddy" });
  assert.equal((await two.ask(`/api/p/${mika.patientKey}`)).status, 404);
});

test("a guest gets a private demo with one tap, and an account is left as it was", async () => {
  const guest = browser();
  const mine = (await guest.ask("/api/guest", {})).json;
  assert.equal(mine.as, "mia");
  assert.match(guest.set, /HttpOnly/i);
  assert.match((await guest.ask(`/p/${mine.patientKey}/today`)).text, />Mika<\/span><\/h1>/);
  assert.equal((await guest.ask(`/api/d/${mine.doctorKey}`)).status, 200);

  // The note that this is a demo opens once, right after coming in.
  assert.match((await guest.ask(`/p/${mine.patientKey}/today?demo=1&tips=1`)).text, /This is a demo\./);
  assert.match((await guest.ask(`/d/${mine.doctorKey}/home?demo=1`)).text, /This is a demo\./);
  assert.doesNotMatch((await guest.ask(`/p/${mine.patientKey}/today`)).text, /This is a demo\./);

  const other = browser();
  const theirs = (await other.ask("/api/guest", {})).json;
  assert.notEqual(theirs.patientKey, mine.patientKey);
  assert.equal((await other.ask(`/api/p/${mine.patientKey}`)).status, 404);
  assert.equal((await browser().ask(`/api/p/${mine.patientKey}`)).status, 404);

  const { me, email, patientKey } = await person();
  await me.ask(`/api/p/${patientKey}/chat`, { action: "save", text: "Is it okay to nap?" });
  await me.ask(`/api/p/${patientKey}`, { action: "agree" });
  assert.notEqual((await me.ask("/api/guest", {})).json.patientKey, patientKey);
  assert.equal((await me.ask(`/api/p/${patientKey}`)).status, 404);
  assert.equal((await me.ask("/api/login", { email, password: PASSWORD })).json.patientKey, patientKey);
  assert.ok((await me.ask(`/api/p/${patientKey}`)).json.patientAgreed);
  assert.match((await me.ask(`/p/${patientKey}/plan`)).text, /Is it okay to nap\?/);
});

test("starting over keeps the account and its notes", async () => {
  const { me, patientKey } = await person();
  await me.ask(`/api/p/${patientKey}/chat`, { action: "save", text: "Is it okay to nap?" });
  await me.ask(`/api/p/${patientKey}`, { action: "agree" });
  assert.equal((await me.ask("/api/demo", {})).json.patientKey, patientKey);
  assert.equal((await me.ask(`/api/p/${patientKey}`)).json.patientAgreed, null);
  assert.match((await me.ask(`/p/${patientKey}/plan`)).text, /Is it okay to nap\?/);
});

test("deleting an account removes it with everything saved for it", async () => {
  const { me, email, patientKey } = await person();
  assert.equal((await browser().ask("/api/account", null, "DELETE")).status, 401);
  const before = me.cookie;
  assert.equal((await me.ask("/api/account", null, "DELETE")).status, 200);
  me.cookie = before;
  assert.equal((await me.ask(`/api/p/${patientKey}`)).status, 404);
  assert.equal((await me.ask("/api/demo", {})).status, 401);
  assert.equal((await browser().ask("/api/login", { email, password: PASSWORD })).status, 401);
});

test("too many wrong passwords from one address have to wait", async () => {
  const me = browser();
  for (let i = 0; i < 30; i += 1) assert.equal((await me.ask("/api/login", { email: "mika@gmail.com", password: "wrong" })).status, 401);
  assert.equal((await me.ask("/api/login", { email: "mika@gmail.com", password: "docbuddy" })).status, 429);
});
