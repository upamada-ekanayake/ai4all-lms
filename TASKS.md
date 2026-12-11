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
