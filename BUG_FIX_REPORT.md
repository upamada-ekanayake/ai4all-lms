# Bug fix report — Ai4All LMS prototype

## BUG-01 — Video completion bypass (High)

- Original behavior: seeking to the end of a video marked the lesson complete.
- Root cause: progress used the current video position as completion evidence.
- Fix: track unique merged playback intervals on the client and validate them on the server. Completion requires 90% verified coverage.
- Files: lib/types.ts, lib/watch.ts, lib/progress.ts, app/api/progress/route.ts, components/video-player.tsx, lib/seed.ts, tests/watch.test.ts.
- Result: seek-to-end is rejected; 89% stays incomplete; 90% completes; repeated segments do not double-count.

## BUG-02 — Refresh counted as tab-switch violation (Low)

- Fix: delay the warning and cancel it on page hide or unload. Genuine visibility changes are still recorded.
- Files: components/quiz-runner.tsx, app/api/quiz/[action]/route.ts.

## BUG-03 — Outdated login copy (Low)

- Fix: replaced the “no password recovery” statement with neutral demonstration sign-in text.
- Files: components/login-form.tsx.

## BUG-04 — Internal demo instruction (Low)

- Fix: removed the internal administrator instruction from the student certificate page.
- Files: app/(student)/certificates/page.tsx.

## Certificate approval confirmation (Medium)

- Fix: added a confirmation dialog showing student, course, language, completion, score and eligibility.
- Files: components/certificate-review.tsx.

## PDF verification URL (Low)

- Fix: printed and linked the full verification URL, including the scheme.
- Files: lib/certificate-pdf.ts.

## Live Gemini readiness

- Fix: configured and verified live Gemini using the provided key. Updated the default model to a supported alias.
- Files: .env.local (not committed), lib/ai.ts, .env.example, README.md.