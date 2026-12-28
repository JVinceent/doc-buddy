<div align="center">

<img src="public/favicon.svg" alt="" width="88">

# Doc Buddy

### Speak up while your doctor is still on the call.

Doc Buddy checks that a patient understood the plan before an online consult ends, then helps her follow it until the next visit.

[![Live demo](https://img.shields.io/badge/demo-live-0a66c2)](https://doc-buddy.vercel.app) [![License: MIT](https://img.shields.io/badge/license-MIT-1d9d56)](LICENSE) ![Next.js 16](https://img.shields.io/badge/Next.js-16-101827) ![TypeScript 5](https://img.shields.io/badge/TypeScript-5-3178c6)

[Live demo](https://doc-buddy.vercel.app) | [Watch the video](https://doc-buddy.vercel.app/doc-buddy-demo.mp4) | [Quick start](#quick-start) | [Credits](#credits)

</div>

## Demo video

https://github.com/user-attachments/assets/3b737d3b-2926-408a-a5d4-a205d67ab0c5

The demo is 1 min 30 s, with sound. If the player does not load, [watch it on the Doc Buddy site](https://doc-buddy.vercel.app/doc-buddy-demo.mp4).

> [!IMPORTANT]
> Doc Buddy is an AI, not a doctor. She does not diagnose, change medicine or replace emergency care. This is a hackathon demo, not a medical service.
>
> In immediate danger in the Philippines, call **911**. NCMH Crisis Hotline: **1553** ([source](https://www.pna.gov.ph/article/grief-financial-strain-can-bring-on-holiday-blues-ncmh)), **0919-057-1553** or **0917-899-8727** ([source](https://www.pna.gov.ph/article/christmas-isnt-merry-for-everyone-heres-how-to-help)).

## Contents

- [The problem](#the-problem)
- [Features](#features)
- [How it works](#how-it-works)
- [Try the demo](#try-the-demo)
- [Accounts and data](#accounts-and-data)
- [AI models](#ai-models)
- [Safety by design](#safety-by-design)
- [Architecture](#architecture)
- [Quick start](#quick-start)
- [Known limits](#known-limits)
- [Credits](#credits)
- [License](#license)

## The problem

Some patients say "Opo" (yes) out of shyness when they have not understood, and then have to follow the plan alone. Doc Buddy is built for Filipino students aged 18 to 24 with depressive symptoms, and the psychiatrists who treat them.

- In one US study, patients recalled only about half (49%) of their doctor's advice unaided a week later. ([Study of 101 patients](https://pmc.ncbi.nlm.nih.gov/articles/PMC5794108/))
- Moderate to severe depressive symptoms among Filipinos aged 15 to 24 rose from 9.6% in 2013 to 20.9% in 2021. ([Study](https://pmc.ncbi.nlm.nih.gov/articles/PMC12116253/))

## Features

| For the patient | For the doctor |
|---|---|
| Explains the plan back in her own words, by voice or by typing | Sees a mix-up at once, with both sides' words next to each other |
| Gets only the plan her doctor approved | Edits and approves the plan before anything is sent |
| Checks in each day on mood, medicine and sleep | Opens one page with the last 14 days at any point of the consult |
| Asks questions in a chat that quotes the approved plan | Gets a short list of what is worth asking |
| Marks where it hurts and how strong it is | Sees the notes the patient chose to share |
| Reaches Help from every screen | Sees a note when an answer mentions danger |
| Signs up, logs in on any device and can delete the account | Joins a patient on another device with a code |

Both sides have a light and a dark mode.

## How it works

1. **Agree.** The patient and the doctor both agree before Doc Buddy takes notes.
2. **The doctor explains.** The plan is written down on the doctor's page as the demo consult goes on. The patient can type or say a question at any time.
3. **"Opo, Doc."** The doctor taps "Ask Mika to explain". Doc Buddy asks about the medicine, when to get help and the next visit, one at a time.
4. **The mix-up shows.** The doctor sees her own words beside the patient's, with a line she could say to clear it up, and Doc Buddy asks again. A plain "Opo" never counts as an explanation.
5. **The doctor approves.** She reads the whole plan, edits it if needed and sends it to the patient's phone.
6. **Until the next visit.** The patient has her plan, a daily check-in, the chat and a drawing for pain. Before the visit, she chooses which notes to share, and she can take them back or erase them.

## Try the demo

Open [doc-buddy.vercel.app](https://doc-buddy.vercel.app) and select "Continue as guest". One tap opens Mika's Home, with no account. Mika and Dra. Cruz are fictional.

To pick a side, select "Log in" instead:

| Role | Email | Password | Opens |
|---|---|---|---|
| Patient, Mika | `mika@gmail.com` | `docbuddy` | Her day, with a check-in, the chat and her notes |
| Doctor, Dra. Cruz | `dra.cruz@gmail.com` | `docbuddy` | Her Home, where "Start consult" opens the visit |

A laptop shows both sides of a consult next to each other. On a phone, switch between them at the top. To begin again as Mika, open the menu on Home, then "More" and "Start over".

Every guest visit and every log in as Mika or Dra. Cruz starts a private demo, so visitors never see each other's consult.

**To use a phone and a laptop together:**

1. On the phone, continue as guest, or log in as Mika or with your own account. Open the Doc Buddy tab and select "My doctor is on another device". A six-character code appears.
2. On the laptop, log in as Dra. Cruz and select "Join with a code" on her Home.
3. Type the code. Both devices are now in the same consult.

## Accounts and data

The sign-up form is for patients. It asks for a nickname, an email and a password. A new person sees their own name and starts with the same made-up plan as Mika, so every screen works right away.

- **Passwords** are checked on the server. Supabase Auth keeps the accounts, and the app never saves a password itself.
- **A log in lasts seven days**, in a signed cookie that page scripts cannot read. "Log out" is in the menu, under "More".
- **Only that person can open their pages.** The address alone is not enough.
- **Codes** last ten minutes and work once. A new code also ends what an earlier doctor could open.
- **What is saved:** the email, the nickname, the check-ins and the consult, until the person selects "Delete my account".
- **The AI never receives** the nickname from the form or the email.

This is a demo, so please do not enter real health information.

## AI models

All models run on [Groq](https://groq.com) and are called from the server only.

| Model | Made by | What it does in Doc Buddy |
|---|---|---|
| [`openai/gpt-oss-120b`](https://huggingface.co/openai/gpt-oss-120b) | OpenAI | Compares the patient's explanation with the doctor's plan, picks the part of the plan that answers a chat question, and writes short replies that only listen |
| [`openai/gpt-oss-20b`](https://huggingface.co/openai/gpt-oss-20b) | OpenAI | Takes over when the main model is over its limit |
| [`whisper-large-v3`](https://huggingface.co/openai/whisper-large-v3) | OpenAI | Turns the patient's recording into text |

Text requests use a temperature of 0 and a fixed answer format (JSON Schema), so the app can check every reply before it uses it.

## Safety by design

- **The doctor decides.** The server sends the patient no plan until the doctor approves it.
- **The chat quotes, it does not advise.** The AI only picks which part of the approved plan fits the question, and the app shows that part word for word. If nothing fits, it says so and offers to save the question for the doctor.
- **Danger words come first.** Fixed rules look for self-harm, chest pain, trouble breathing and fainting before the chat sends anything to the AI. A match opens Help, and the message is not sent.
- **Feelings are met with listening.** A fixed rule swaps the reply for a safe line if it contains advice, medicine or promises. If the AI notices a hint of self-harm that the danger words missed, Help opens.
- **Locked pages.** Every page and route checks who is logged in. The patient and the doctor also have different random keys, and one key does not open the other side.
- **Clear labels.** Saved sample results are marked "Sample result". If the AI is unavailable, answers show as "Not checked yet".
- **Nobody is alerted automatically.** A strong or dangerous pain report opens Help and is marked urgent, but the doctor sees it only after the patient shares it.

## Architecture

```mermaid
flowchart LR
  P["Patient's phone"] --> S["Next.js server on Vercel"]
  D["Doctor's laptop"] --> S
  S --> R{"Fixed safety rules"}
  R -- "danger words" --> H["Help screen"]
  R -- "everything else" --> G["Groq: gpt-oss and Whisper"]
  S --> DB[("Supabase: accounts and consults")]
```

The diagram shows the path of a chat message. Without the Supabase settings, accounts and consults stay in memory.

| Layer | Tool |
|---|---|
| Front end | Next.js 16, React 19, TypeScript, Tailwind CSS 4 |
| Back end | Next.js route handlers |
| Database | Supabase (Postgres, with Row Level Security on) |
| Accounts | Supabase Auth, called from the server only |
| AI | Groq |
| Hosting | Vercel, Singapore region |

```text
app/          Pages and API routes. p/ is the patient's side, d/ is the doctor's
components/   Screens for the patient, the doctor, Help and the mascot
lib/          Consult steps, AI calls, safety rules, accounts and storage
supabase/     Database schema
tests/        Tests that run against a started site
```

## Quick start

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/JVinceent/doc-buddy.git
cd doc-buddy
npm install
npm run dev
```

Open http://localhost:3000. It works without any account or key, using saved sample answers.

### Settings

Copy `.env.example` to `.env.local` and fill in what you need. All values are read on the server only. Never commit `.env.local`.

| Name | Needed for | Without it |
|---|---|---|
| `GROQ_API_KEY` | Checking answers, chat and speech to text | The app runs in sample mode and says so |
| `SUPABASE_URL` | Saving accounts and consults | Both stay in memory until the server stops |
| `SUPABASE_SECRET_KEY` | Saving accounts and consults, and signing the log in cookie | Same as above |

To use Supabase, run [`supabase/schema.sql`](supabase/schema.sql) in its SQL Editor first. Accounts need no extra setup there.

### Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the site for development |
| `npm run build` | Makes the production build |
| `npm start` | Runs the production build |
| `npm run lint` | Checks the code style |
| `npm test` | Runs the tests. Start the site first in another terminal, with all three settings empty |

## Known limits

- No doctor has reviewed the medicine, coffee, warning, danger-word or pain rules yet, or how the chat replies to feelings. A real doctor must check them before any real use.
- The danger-word rules will miss some phrases. In our last test with 21 new self-harm phrases they caught 10, and we then added the others. This is why Help is on every patient screen.
- The app's text is in English for now. Patients can type or speak in Tagalog or Taglish, and the danger-word rules cover both.
- Taglish speech to text has not been tested with real voices, and the AI can misjudge an answer. The doctor always sees the patient's exact words and decides.
- Emails are not verified, and there is no way to reset a forgotten password. Both need an email service.
- The app cannot check if someone is a real doctor, so nobody can sign up as one. Dra. Cruz is a demo log in with a public password.
- The doctor's pages say "she" and "her" for every patient.
- The limit on repeated log in tries is counted by each server on its own.
- "Start again" on the demo page also works without a log in. Those demos open for anyone who has their link.
- Recordings go to Groq to be turned into text, and the app does not save them. Typed answers and questions also go to Groq to be checked.
- Demo consults cannot be opened after one day. They are deleted the next time someone starts a demo. The consult of an account is kept.
- Reminders appear inside the page only. There are no notifications.
- Reading the plan aloud uses the phone's own voice. It uses an English voice, or says that the device has none.
- Each demo has a limit of 40 AI calls, an account has 40 a day, and the free AI service has its own daily limit.

## Credits

### Repositories

| Project | How we used it | License |
|---|---|---|
| [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics) | The method for drawing the demo video with code, and its sound effects | MIT, sounds CC0 |
| [DirectorKun/app-preview-video](https://github.com/DirectorKun/app-preview-video) | Ideas for the structure of the demo video. No code or files were copied | CC BY-NC-SA 4.0 |
| [microsoft/playwright](https://github.com/microsoft/playwright) | Recording the app for the demo video | Apache 2.0 |
| [vercel/next.js](https://github.com/vercel/next.js), [facebook/react](https://github.com/facebook/react), [tailwindlabs/tailwindcss](https://github.com/tailwindlabs/tailwindcss) | The app itself | MIT |

### Sound, voice and type

- **Sound effects (CC0):** [Kenney](https://kenney.nl/assets), and these Freesound authors: [qubodup](https://freesound.org/people/qubodup/sounds/60013/), [adh.dreaming](https://freesound.org/people/adh.dreaming/sounds/671105/), [ethernel0](https://freesound.org/people/ethernel0/sounds/776016/), [Squirrel_404](https://freesound.org/people/Squirrel_404/sounds/683048/), [LegitCheese](https://freesound.org/people/LegitCheese/sounds/571513/), [Sadiquecat](https://freesound.org/people/Sadiquecat/sounds/824189/), [florianreichelt](https://freesound.org/people/florianreichelt/sounds/683101/), [Narjara](https://freesound.org/people/Narjara/sounds/527522/), [Breviceps](https://freesound.org/people/Breviceps/sounds/447909/) and [MeanRaccoon](https://freesound.org/people/MeanRaccoon/sounds/830856/).
- **Narration:** made with [ElevenLabs](https://elevenlabs.io).
- **Video tools:** [FFmpeg](https://ffmpeg.org).
- **Fonts:** [Montserrat](https://fonts.google.com/specimen/Montserrat) and [Open Sans](https://fonts.google.com/specimen/Open+Sans), under the SIL Open Font License.

Made by [John Vincent Doria](https://github.com/JVinceent) for the [E-Konsulta Christmas Hackathon 2026](https://hackathon.ekonsultaclinic.ph/guide).

## License

[MIT](LICENSE). The projects listed under Credits keep their own licenses.
