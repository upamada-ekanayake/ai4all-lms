# Ai4All — Interactive Learning Platform Prototype

A high-fidelity, standalone demonstration of the proposed Ai4All LMS: multilingual AI
courses, a lesson-aware study assistant, a working assessment, and an end-to-end
certificate approval workflow with PDF and QR verification.

This is **not** a production system. All people, records and certificates are synthetic.

## Stack

- Next.js 15.5 (App Router) · React 19 · TypeScript · Tailwind CSS 3.4
- Lucide icons · Recharts
- Local JSON data store (`data/db.json`) behind `lib/db.ts` (no database server)
- Google Gemini API via a server route (optional; labelled demo answers without a key)
- pdf-lib + qrcode for certificates · ffmpeg-built narrated lesson video
- Vitest for logic tests · Playwright for browser capture and PDF previews

## Install and start

Requires Node.js 20+.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

The first start seeds `data/db.json`. To start clean, delete that file or use
**Presentation tools → Reset demo data**.

Production check: `npm run build && npm start` (port 3000).
Tests: `npm test` (45 tests). Type check: `npx tsc --noEmit`.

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

The login page has one-click **Student / Instructor / Administrator** buttons. The
**Presentation tools** button at the bottom right switches accounts, prepares
scenarios and resets the data.

## Gemini configuration

1. Copy `.env.example` to `.env.local`.
2. Set `GEMINI_API_KEY=...` (optionally `GEMINI_MODEL`, default `gemini-flash-lite-latest`).
3. Restart the app.

Without a key, the assistant uses a labelled demonstration answer library. The panel
always shows **Live Gemini** or **Demo answers**. The key is read only on the server and
is never sent to the browser. Live failure modes (invalid key, quota, timeout, missing
model, network) return a readable error with a retry control; they do not silently fake
a live answer.

`GET /api/ai` reports the active mode and model name. Live mode was verified with the configured key on 2026-12-11. Set `GEMINI_MODEL` to any model your Google AI account supports if the default is unavailable.

## Lesson video

`public/media/ai4all-explainer.mp4` is a 72-second, five-slide narrated introduction to
the course. It was built locally from original HTML slides, Windows speech synthesis and
ffmpeg; see `scripts/build-video.mjs`. Progress requires 90% playback coverage, and the
position resumes per lesson and language. The previous manual "mark complete" shortcut
now lives in **Presentation tools → Prepared scenarios**.

## Demo reset and scenarios

Open **Presentation tools** (bottom right):

- **Prepared scenarios** — mid-course, ready for a certificate, pending request, approved certificate.
- **Demo accounts** — switch role or certificate stage.
- **Reset demo data** — restores the seeded store after a confirmation.

Scenarios write synthetic progress and certificates to the local store. They are
presentation shortcuts, not production controls.

## Documentation

- `DESIGN.md` — design system
- `PROTOTYPE_PLAN.md` — scope and acceptance criteria
- `DEMO_GUIDE.md` — 5–8 minute presentation script
- `FEATURE_STATUS.md` — what is verified, simplified, simulated or deferred
- `TEST_REPORT.md` — actual checks and results
- `LIMITATIONS.md` — prototype boundaries
- `TASKS.md` — build and refinement log
- `knowledge.md` — implementation notes for the next developer
- `AGENTS.md` — agent setup and conventions
- `evidence/screenshots/final/` — final screenshots and a rendered certificate
- `evidence/manual-testing/` — original 57 manual testing screenshots
- `evidence/regression-testing/` — post-fix regression screenshots

## Certificate verification

Open `/verify` or `/verify/AI4ALL-2026-0142`. QR codes inside the PDF point to
`APP_BASE_URL/verify/<id>`; without that variable the app uses the request host.
A phone can scan the code only when the app is reachable on the machine's network
address (for example `http://192.168.x.x:3000`). The QR payload is verified by a unit
test; scanning from a physical phone was not tested.
