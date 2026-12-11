# Test Report

Date: 11 December 2026 · Windows 11 · Node.js 26.13.1 · Next.js 15.5.29 ·
Chromium 1255 (Playwright 1.49) · production build served with `npm start` on port 3000.

## Automated checks

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | **Pass** (exit 0) |
| Unit tests | `npm test` (Vitest) | **32 passed / 32**, 4 files |
| Production build | `npm run build` | **Pass** (exit 0) |
| Responsive overflow | `node scripts/responsive-check.mjs` | **35 page/viewport combinations, 0 overflow** |
| Console errors | `node scripts/console-check.mjs` | **13 pages, 0 console/page/network errors** |

Responsive widths: 375, 768, 1280, 1440, 1920. Pages: landing, login, dashboard,
catalog, learning (Sinhala), certificates, assistant, quiz, admin overview, admin
certificates, admin analytics, instructor, verification.

### New tests in this refinement
- All three languages have complete learning, assistant and assessment copy; translated
  assessment instructions differ from English.
- Seeded lesson completions span 42 days (was 5), so the eight-week activity chart has a
  realistic history; weekly buckets contain activity in several weeks.
- Certificate PDF with a 50-character recipient name renders one A4 landscape page with
  a title, valid `%PDF-` header and more than 5 KB of content.
- The QR payload decodes with `jsqr` to the exact public verification URL.
- Existing 26 tests for progress, quiz lock, certificate eligibility and seeded data
  continue to pass.

## Workflow checks against the built app

| Workflow | Observed result |
|---|---|
| Demo login and role separation | Student, instructor and administrator portals open correctly |
| Prepared scenario | “Certificate awaiting review” set 6/6 lessons and a passed quiz, then created a pending request |
| Quiz start | 201/200 with an attempt; timer starts |
| AI during quiz | `POST /api/ai` returned **423** with the lock message |
| AI after submit | **200**; assistant available again |
| Quiz submission | 5/5 correct scored 100%; result page showed review explanations |
| Submission confirmation | Dialog appeared with 4/5 answered and “Keep working” retained the attempt |
| Certificate approval | 200; certificate `AI4ALL-2026-3658` created and shown to the student |
| PDF download | 200; 9 KB `%PDF-` file; rendered to PNG with pdf.js and visually inspected |
| PDF layout | Recipient, course, dates, score, language, QR panel and disclaimer all visible; watermark behind text |
| Public verification | “Valid certificate” for the approved ID |
| Duplicate request / repeat decision / student approval | 409 / 409 / 403 (verified in the earlier pass; routes unchanged) |
| Archive progress | Approved rows show recorded completion (100%, 6/6) not live 0/6 |
| Demo reset | Restored seeded state before and after capture |
| Presentation tools | Opened from the dashboard; account list and scenarios rendered correctly |
| Live Gemini failure path | With an invalid key, a real Gemini call returned **502 INVALID_KEY** and a readable message |

Not verified: a **successful** live Gemini answer (no valid key available), physical QR
scanning, the tab-warning banner in this final pass (it was verified visually earlier;
the server endpoint and handler are unchanged), screen readers, browsers other than
Chromium, load or concurrency.

## Visual review (final screenshots)

24 PNG screenshots, one real PDF and one rendered PDF preview are in
`evidence/screenshots/final/`. They were captured from the production build by
`scripts/capture-final.mjs`; the PDF preview was rendered from the actual PDF by
`scripts/render-pdf.mjs`.

Reviewed in this pass and fixed:
- Landing branding now reads “Ai4All Learning Space”; the hero Sinhala chip no longer clips.
- Admin certificate table no longer overflows behind the review panel; completion and
  assessment score are separate columns.
- Learning activity chart is populated after spreading seeded completion dates.
- Certificate watermark moved behind content so dates stay legible.
- Presentation tools replace the old header switcher, sidebar reset and duplicate labels.
- Mobile dashboard, learning view and catalog have no horizontal overflow.

Not visually verified: every admin sub-page at every width, print output, dark mode
(not built).

## Final presentation-readiness audit (2026-12-11)

Additional checks:
- TypeScript: pass (exit 0).
- Vitest: 45/45 passed (5 files).
- Production build: pass (exit 0).
- Console check: 13 pages, 0 console/page/network errors.
- Responsive check: 35 page/viewport combinations, 0 overflow (375-1920px).
- Admin and instructor pages: 18 page/viewport combinations, 0 overflow, 0 console errors.
- Live Gemini: GET /api/ai reported live mode; POST /api/ai returned a successful answer.
- AI lock during assessment: API returned 423 while an attempt was active; UI showed the lock panel.
- Certificate approval, rejection, notifications, PDF generation, and valid/invalid verification: exercised by the capture workflow and API calls.
- QR physical phone scan: not performed. APP_BASE_URL supports a network-accessible base URL; phone instructions are in DEMO_GUIDE.md.
