# Ai4All — Interactive Learning Platform Prototype

A high-fidelity, standalone demonstration of the proposed Ai4All LMS: multilingual AI
courses, a lesson-aware study assistant, a working assessment, and an end-to-end
certificate approval workflow with PDF and QR verification.

This is **not** a production system. All people, records and certificates are synthetic.

## Stack

- Next.js 15.5 (App Router) · React 19 · TypeScript · Tailwind CSS 3.4
- Lucide icons · Recharts
- Local JSON data store (`data/db.json`) behind `lib/db.ts` (no database server)
- Google Gemini API via a server route (optional; labelled demo mode without a key)
- pdf-lib + qrcode for certificates
- Vitest for logic tests · Playwright for browser capture

## Install and start

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

First start seeds `data/db.json` automatically. To start clean, delete `data/db.json`
or use **Reset demo data** in the sidebar.

Production check: `npm run build && npm start` (port 3000).
Tests: `npm test`.

## Demo accounts

Password for every account: `Demo123!`

| Role | Email | State |
|---|---|---|
| Student | student@demo.ai4all.test | New learner, one lesson started |
| Student | learner@demo.ai4all.test | Mid-course (3 of 6 lessons) |
| Student | eligible@demo.ai4all.test | 100% complete, eligible to request |
| Student | pending@demo.ai4all.test | Request already pending |
| Student | approved@demo.ai4all.test | Certificate approved (Sinhala track) |
| Instructor | instructor@demo.ai4all.test | Two batches assigned |
| Administrator | admin@demo.ai4all.test | Full portal |

The login page also has one-click “Continue as Student / Instructor / Administrator”
buttons, and the header has a **Switch demo** menu.

## Gemini configuration

1. Copy `.env.example` to `.env.local`.
2. Set `GEMINI_API_KEY=...` (optionally `GEMINI_MODEL`, default `gemini-2.5-flash`).
3. Restart `npm run dev`.

Without a key, the assistant uses a labelled demonstration answer library. The panel
always shows **Live Gemini** or **Demo mode**. The key is read only on the server and is
never sent to the browser.

## Demo reset

Use **Reset demo data** at the bottom of the sidebar, or **System settings → Reset
demonstration data**. A confirmation is required. The action re-seeds `data/db.json`
and does not touch project files.

## Documentation

- `DESIGN.md` — design system
- `PROTOTYPE_PLAN.md` — scope and acceptance criteria
- `DEMO_GUIDE.md` — presentation script
- `FEATURE_STATUS.md` — what is verified, simplified, simulated or deferred
- `TEST_REPORT.md` — actual checks and results
- `LIMITATIONS.md` — prototype boundaries
- `TASKS.md` — build log and next steps
- `knowledge.md` — implementation notes for the next developer
- `AGENTS.md` — agent setup and conventions

## Certificate verification

Open `/verify` or `/verify/AI4ALL-2026-0142`. QR codes inside the PDF point to
`APP_BASE_URL/verify/<id>`; without that variable the app uses the request host.
A phone can scan the code only when the app is reachable on the machine's network
address (for example `http://192.168.x.x:3000`).
