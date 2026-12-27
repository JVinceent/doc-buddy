# Doc Buddy

Doc Buddy is a companion for online consults. She helps a shy patient ask questions while the doctor is still on the call, asks the patient to explain the plan back, and later answers questions from the plan the doctor approved.

**Try it:** https://doc-buddy.vercel.app

Press "Subukan ang demo" to play both sides of the consult. A laptop shows Mia and Dra. Cruz side by side. On a phone, switch between them at the top, and a green dot shows whose turn it is.

Made for the E-Konsulta Christmas Hackathon 2026. It is a demo, not a medical service.

> **Doc Buddy is an AI, not a doctor.** She does not diagnose, change medicine or replace emergency care. In immediate danger in the Philippines, call 911. NCMH Crisis Hotline: 1553 ([source](https://www.pna.gov.ph/article/grief-financial-strain-can-bring-on-holiday-blues-ncmh)), 0919-057-1553 or 0917-899-8727 ([source](https://www.pna.gov.ph/article/christmas-isnt-merry-for-everyone-heres-how-to-help)).

## The problem

Some patients say "Opo" out of shyness when they have not understood, and then have to follow the plan alone. We built this for Filipino students aged 18 to 24 with depressive symptoms, and the psychiatrists who treat them.

- In one US study, patients recalled only about half (49%) of their doctor's advice unaided a week later. ([Study of 101 patients](https://pmc.ncbi.nlm.nih.gov/articles/PMC5794108/))
- Moderate to severe depressive symptoms among Filipinos aged 15 to 24 rose from 9.6% in 2013 to 20.9% in 2021. ([Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12116253/))

## How it works

1. **Agree.** The patient and the doctor both agree before Doc Buddy takes notes.
2. **Ask Doc for me.** The patient types or says a question, and Doc Buddy passes on her exact words during the call.
3. **Explain back.** Doc Buddy asks the patient about the medicine, when to get help and the next visit.
4. **Doctor's review.** The doctor sees what is clear and what is worth repeating, explains it again if needed, edits the plan and approves it.
5. **After the call.** The patient gets My Plan, Chat, a daily check-in and a drawing to mark where it hurts. She chooses what to share with the doctor.

### Safety rules in the code

- The server sends the patient no plan until the doctor approves it.
- The patient and the doctor have separate random keys, and one key does not open the other side.
- Fixed rules look for danger words before Chat sends anything to the AI: self-harm, chest pain, trouble breathing and fainting. A match opens Help now, and the message is not sent to the AI.
- For chest pain, trouble breathing or fainting, Help now shows 911 and the nearest ER first, with the crisis lines below.
- A strong or dangerous pain report also opens Help now. It is saved and marked urgent, but the doctor sees it only after the patient shares it. Nobody is alerted automatically.
- In Chat, the AI only picks which part of the approved plan fits the question. The app then shows that part word for word. If nothing fits, it says so and offers to save the question.
- If the AI is unavailable, answers show as "Not checked yet". Saved sample results are always labelled.

## What is simulated

- **All health data is made up.** Mia and Dra. Cruz are not real people. Please do not enter real health information.
- The video call is a set of captions from one sample consult. There is no live video, and Doc Buddy does not listen to a real call.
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

- No doctor has reviewed the medicine, coffee, warning, danger-word or pain rules yet. A real doctor must check them before any real use.
- The danger-word rules will miss some phrases. In our last test with 21 new self-harm phrases they caught 10, and we then added the others. The help button is on every patient screen for this reason.
- Taglish speech to text has not been tested with real voices, and the AI can misjudge an answer. The doctor always sees the patient's exact words and decides.
- There are no accounts. Anyone with a consult's link can open that side of it.
- Recordings go to Groq to be turned into text, and the app does not save them. Typed answers and questions also go to Groq to be checked.
- Consults cannot be opened after one day. They are deleted the next time someone starts a demo.
- Reminders appear inside the page only. There are no notifications.
- Each consult has a limit of 15 AI calls, and the free AI service has its own daily limit.

## License

[MIT](LICENSE)
