# Build Log

## Done
- [x] Workspace inspection, git init, `.gitignore`
- [x] Superpowers cloned and skills copied to `.agents/skills` (commit recorded)
- [x] Awesome Design MD inspected; Linear adapted into `DESIGN.md`
- [x] `PROTOTYPE_PLAN.md`, design tokens, Tailwind theme, fonts (Inter, Noto Sinhala, Noto Tamil)
- [x] JSON data store, seed (7 demo accounts, 20 synthetic students, 3 batches)
- [x] Landing page with hero, courses, languages, AI, certificates, FAQ, footer
- [x] Demo login, one-click roles, registration, logout, account switch
- [x] Student shell: dashboard, my courses, catalog, certificates, assistant, profile, help
- [x] Learning view: module rail, multilingual content, generated sample video, progress
- [x] Video tracking at 90% plus labelled demo completion control
- [x] Quiz engine: timer, persisted answers, warnings, scoring, review, retry
- [x] AI assistant: Gemini route, demo library, mode labels, quiz lock (HTTP 423)
- [x] Certificate request, admin approve/reject, notifications, PDF, QR verification
- [x] Admin portal: overview, students, courses, batches, assessments, analytics,
      AI settings, system settings
- [x] Instructor portal: dashboard, courses, students, assessments
- [x] 26 Vitest tests for progress, scoring, eligibility, AI lock, seed consistency, PDF
- [x] Documentation set

## Refinement pass (11 December 2026)
- [x] Presentation tools panel with account switching, four scenarios and reset
- [x] Removed repeated prototype labels from working screens; kept one global indicator
- [x] Landing branding fixed to “Ai4All Learning Space”; new course illustrations
- [x] Login account list collapsed; validation and non-working remember control removed
- [x] Learning interface localised in English, Sinhala and Tamil
- [x] New 72-second narrated explainer video and poster (`scripts/build-video.mjs`)
- [x] Manual “mark complete” shortcut moved out of the player into Presentation tools
- [x] AI panel: Markdown, retry, localized suggestions, live error mapping
- [x] Assessment instructions localised; confirmation captured; navigator retained
- [x] Certificate PDF redesigned; rendered to PNG and inspected
- [x] Admin certificate table separates completion from assessment score
- [x] Activity chart fixed by spreading seeded completion dates over 42 days
- [x] 6 new tests (32 total); console check; 35-combination responsive check
- [x] Final screenshots in `evidence/screenshots/final/`

## Verified at handover
- [x] Playwright screenshot capture in `evidence/screenshots/` (23 PNG + 1 real PDF)
- [x] Responsive viewport checks (375, 768, 1280, 1440, 1920) — 35 combinations, 0 overflow
- [x] Production build verification (`npm run build`, `npm start`)
- [x] 26 Vitest tests and TypeScript check pass
- [x] Final audit pass; results recorded in `TEST_REPORT.md`
- [x] Rejection path, duplicate requests and role checks verified over HTTP
- [x] Demo data reset to the seeded state after capture

## Next steps (production, out of scope)
RAG over course material, real authentication with institutional SSO, hosted database,
email delivery, video streaming with signed URLs, accessibility audit, deployment.
