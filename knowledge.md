# Implementation Knowledge

## Where things live

| Concern | File |
|---|---|
| Data shape | `lib/types.ts` |
| JSON store, seeding entry | `lib/db.ts`, `lib/seed.ts` |
| Demo accounts and seeded progress | `lib/seed.ts` |
| Course content, quiz, languages | `lib/content.ts` |
| Progress, eligibility, score rules | `lib/progress.ts` |
| Query helpers, summaries, activity | `lib/queries.ts` |
| Quiz lock and timer rules | `lib/quiz.ts` |
| AI prompt, Gemini call, demo answers | `lib/ai.ts` |
| Certificate PDF | `lib/certificate-pdf.ts` |
| Session cookie and role check | `lib/auth.ts`, `lib/server.ts` |
| Analytics derivations | `lib/analytics.ts`, `lib/instructor.ts` |
| Shared UI | `components/ui.tsx`, `app-shell.tsx` |

## State model
One `data/db.json` document holds users, per-language tracks, quiz attempts, requests,
certificates, notifications, activity and batches. `updateDb(fn)` reads, mutates and
writes in one synchronous step (atomic temp-file rename). The file is gitignored and is
recreated from `seedDatabase()` when missing or unreadable.

Progress is stored per `userId + courseId + language`. `computeProgress` gives 80% for
six lessons (13.33 each) and 20% for a passed quiz. Eligibility requires six completed
lessons **and** a passed quiz in the same track.

## Auth
`ai4all_session` cookie = `userId.HMAC(userId)` with a local secret. `getSessionUser()`
reads the cookie on the server. Students, instructors and administrators are separated by
role at layout level and again in every mutation route. Login and registration use plain
comparison because this is a prototype; this is documented as a limitation.

## Quiz flow
`POST /api/quiz/start` closes stale attempts and returns an existing active attempt or
creates one. Answers persist with `/api/quiz/answer`. `activeAttempt` requires
`active && !submittedAt && within timeLimit+60s`, and is the single source of truth for
AI blocking. `/api/ai` returns 423 when an attempt is active. Submission sets
`active=false`, merges answers, scores, updates `quizPassed`/`bestScore`, writes activity
and a notification, and returns review data (the correct options are only revealed then).

## Certificate flow
`POST /api/certificates/request` re-checks eligibility server-side, blocks duplicate
pending/approved requests, and allows a new request after rejection.
`POST /api/admin/certificates` requires an admin, rejects non-pending rows, generates a
unique `AI4ALL-<year>-<4 digits>`, creates the certificate, and notifies the student.
The PDF route is owner/staff only; `/verify/[id]` is public and reads the same record.

## Gotchas
- Next 15 route params and `searchParams` are Promises — always await them.
- `cookies()` is async.
- Do not import `lib/server.ts` from client components (it pulls `next/navigation`);
  `lib/format.ts` holds shared date helpers.
- `certificate-pdf.ts` uses `drawCircle({ size })`, not `r`, and `degrees()` for rotation.
- Sinhala/Tamil copy must stay in `font-si` / `font-ta` containers.
- The learning header is dark; `LanguageSelect` needs `tone="light"` outside it.
- Demo data reset keeps the current session valid because user IDs are stable.

## Refinement notes (11 December 2026)
- Demo controls live in `components/demo-tools.tsx`; scenarios are written by
  `POST /api/demo/scenario` (`in-progress`, `eligible`, `pending`, `approved`,
  `reset-progress`). Keep it out of the active quiz surface.
- UI copy for the learning and assessment surfaces is in `lib/ui-strings.ts`. Add new
  strings in all three languages; the tests check completeness and uniqueness.
- Gemini errors are typed with `AiError` in `lib/ai.ts`. The route returns 502 with a
  `code` for live failures and no longer hides them behind a demo answer.
- `scripts/build-video.mjs` rebuilds the narrated lesson video (HTML slides → Playwright
  screenshots → Windows SAPI voice → ffmpeg). `scripts/render-pdf.mjs` renders a real PDF
  to PNG with pdf.js for inspection.
- Final evidence comes from `scripts/capture-final.mjs` into
  `evidence/screenshots/final/`; it resets the store before and after.
- Seed completion dates are intentionally spread over the term; do not collapse them to
  "recent" or the activity chart looks empty.

## If execution stops
Resume from `TASKS.md`. The data store is disposable; the source is the truth. Re-run
`npm test` and `npx tsc --noEmit` before continuing UI work.
