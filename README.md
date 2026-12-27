# Doc Buddy

Doc Buddy is a companion for online consults. She helps a shy patient ask questions while the doctor is still on the call, asks the patient to explain the plan back, and later answers questions from the plan the doctor approved.

**Try it:** https://doc-buddy.vercel.app

Press "Log in" twice to open Mika's day. Her email and password are already filled in. To open the doctor's side, change the email to `dra.cruz@gmail.com` and keep the password, which is `docbuddy` for both. Dra. Cruz lands on her Home, where "Start consult" opens the visit and "Log out" is at the top right. "Get started" opens Mika's day after a sample sign-up screen and three tips. To play both sides of a consult as Mika, tap the Doc Buddy tab, then "Your doctor". A laptop shows Mika and Dra. Cruz side by side. On a phone, switch between them at the top, and a green dot shows whose turn it is. After Dra. Cruz approves, Mika goes back to her day with the new plan, and Dra. Cruz can go back to her Home. "Start over" starts the story again. It is in "More", under the round button at the top left of Home.

Made for the E-Konsulta Christmas Hackathon 2026. It is a demo, not a medical service.

> **Doc Buddy is an AI, not a doctor.** She does not diagnose, change medicine or replace emergency care. In immediate danger in the Philippines, call 911. NCMH Crisis Hotline: 1553 ([source](https://www.pna.gov.ph/article/grief-financial-strain-can-bring-on-holiday-blues-ncmh)), 0919-057-1553 or 0917-899-8727 ([source](https://www.pna.gov.ph/article/christmas-isnt-merry-for-everyone-heres-how-to-help)).

## The problem

Some patients say "Opo" (yes) out of shyness when they have not understood, and then have to follow the plan alone. We built this for Filipino students aged 18 to 24 with depressive symptoms, and the psychiatrists who treat them.

- In one US study, patients recalled only about half (49%) of their doctor's advice unaided a week later. ([Study of 101 patients](https://pmc.ncbi.nlm.nih.gov/articles/PMC5794108/))
- Moderate to severe depressive symptoms among Filipinos aged 15 to 24 rose from 9.6% in 2013 to 20.9% in 2021. ([Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12116253/))

## How it works

1. **Agree.** The patient and the doctor both agree before Doc Buddy takes notes.
2. **The doctor explains.** Doc Buddy writes the plan down on the doctor's page. "Mika's last 14 days" stays at the top, so the doctor can open the summary at any point and talk about it. The patient's phone only says "I'm listening", and she can type or say a question for the doctor.
3. **"Opo, Doc."** The doctor taps "Ask Mika to explain". Doc Buddy asks about the medicine, when to get help and the next visit, one at a time.
4. **The mix-up shows at once.** The doctor sees her own words beside the patient's, with a line she could say to clear it up, and Doc Buddy asks again. A plain "Opo" never counts as an explanation. After the last part, the doctor reads the whole plan, edits it if needed and approves it.
5. **After the call.** The patient gets her plan, which her phone can read aloud, Chat, a daily check-in for medicine, mood and sleep, and a drawing to mark where it hurts.
6. **Before the next visit.** She sees her notes and chooses what to share. The doctor gets one page with 14 days and what is worth asking. She can take it back or erase her notes.

Mika's screens and the doctor's have a light and a dark mode. By default they turn dark from 6 PM to 6 AM. Mika can choose Auto, Light or Dark from the menu button on Home, and the doctor at the bottom of each page. Each side keeps its own choice.

### Safety rules in the code

- The server sends the patient no plan until the doctor approves it. During a new consult she still has her earlier approved plan, and nothing from the new one.
- The patient and the doctor have separate random keys, and one key does not open the other side.
- Fixed rules look for danger words before Chat sends anything to the AI: self-harm, chest pain, trouble breathing and fainting. A match opens Help now, and the message is not sent to the AI.
- For chest pain, trouble breathing or fainting, Help now shows 911 and the nearest ER first, with the crisis lines below.
- A strong or dangerous pain report also opens Help now. It is saved and marked urgent, but the doctor sees it only after the patient shares it. Nobody is alerted automatically.
- In Chat, the AI only picks which part of the approved plan fits the question. The app then shows that part word for word. If nothing fits, it says so and offers to save the question.
- When the patient shares a feeling instead of a question, the AI writes a short, kind reply. It only listens. A fixed rule swaps the reply for a safe line if it contains advice, medicine or promises. If the AI notices a hint of self-harm that the danger words missed, Help now opens.
- If the AI is unavailable, answers show as "Not checked yet". Saved sample results are always labelled.

## What is simulated

- **All health data is made up.** Mika and Dra. Cruz are not real people. Please do not enter real health information.
- Doc Buddy is not a video call app. She is meant to work beside the doctor's own call, such as Google Meet or Zoom. That connection is not built yet.
- The sample answers get saved results, marked "Sample result", so the demo always reads the same. The AI checks any other answer.
- The consult is a set of captions from one sample. Doc Buddy does not listen to a real call.
- Log in and sign-up are samples with no real accounts behind them. Log in only knows Mika and Dra. Cruz. It checks the email and password in the browser, and never sends or saves what is typed.
- The demo starts with a made-up plan and medicine, as if Dra. Cruz had approved it at an earlier visit. A consult replaces it only after she approves the new plan.
- The doctor's 14-day summary opens on a made-up story from Dec 10 to 23, and the page itself does not say so. Once Mika shares notes of her own, the 14 days end on that day. Any day she wrote about shows her notes, and the other days, part of the heading and some of the questions still come from the story.
- With no AI key, the app runs in sample mode and says so on the screen.

## Built with

| Part | Tool |
|---|---|
| Website and server | Next.js, React, TypeScript, Tailwind CSS |
| Text AI | `openai/gpt-oss-120b` on Groq, with `openai/gpt-oss-20b` as a spare |
| Speech to text | `whisper-large-v3` on Groq |
| Database | Supabase |
| Hosting | Vercel |

## Run it on your computer

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/JVinceent/doc-buddy.git
cd doc-buddy
npm install
npm run dev
```

Open http://localhost:3000. This works without any account, in sample mode.

**To turn on the AI,** copy `.env.example` to `.env.local` and add your own `GROQ_API_KEY`.

**To save consults in a database,** run [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor, then set `SUPABASE_URL` and `SUPABASE_SECRET_KEY`. Otherwise they stay in memory until the server stops. All three values are read on the server only. Never commit `.env.local`.

**To run the tests,** leave all three values empty, start the site, then run `npm test` in a second terminal. `npm run lint` and `npm run build` check the code.

## Known limits

- No doctor has reviewed the medicine, coffee, warning, danger-word or pain rules yet, or how Chat replies to feelings. A real doctor must check them before any real use.
- The danger-word rules will miss some phrases. In our last test with 21 new self-harm phrases they caught 10, and we then added the others. The help button is on every patient screen for this reason.
- The app's text is in English for now. Patients can still type or speak in Tagalog or Taglish, and the danger-word rules cover both.
- Taglish speech to text has not been tested with real voices, and the AI can misjudge an answer. The doctor always sees the patient's exact words and decides.
- There are no accounts. Anyone with a consult's link can open that side of it.
- Recordings go to Groq to be turned into text, and the app does not save them. Typed answers and questions also go to Groq to be checked.
- Consults cannot be opened after one day. They are deleted the next time someone starts a demo.
- Reminders appear inside the page only. There are no notifications.
- Reading the plan aloud uses the phone's own voice. It uses an English voice, or says that the device has none.
- Each demo has a limit of 40 AI calls, and the free AI service has its own daily limit.

## License

[MIT](LICENSE)
