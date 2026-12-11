# Test Report

Date: 11 December 2026 · Environment: Windows 11, Node.js 26.13.1, Next.js 15.5.29,
Chromium 1255 (Playwright 1.49) · Production build served with `npm start` on port 3000.

## Automated checks

| Check | Command | Result |
|---|---|---|
| TypeScript | `npx tsc --noEmit` | Pass (exit 0, no diagnostics) |
| Unit tests | `npm test` (Vitest) | **26 passed / 26**, 3 files, 515 ms |
| Production build | `npm run build` | Pass (exit 0, all routes compiled) |
| Responsive overflow | `node scripts/responsive-check.mjs` | 35 page/viewport combinations, **0 horizontal overflow** |

Responsive widths checked: 375, 768, 1280, 1440, 1920 px. Pages: `/`, `/login`,
`/dashboard`, `/catalog`, `/learn/ai-fundamentals?lang=si`, `/certificates`, `/assistant`.

### What the unit tests cover
- Progress weighting: 6 lessons = 80%, quiz = 20%, 100% only with both.
- Per-language independence: English at 100% does not change Sinhala (27%) or Tamil (0%).
- Eligibility requires all lessons **and** a passed quiz.
- Quiz scoring: 5/5 = 100% pass, 3/5 = 60% pass, 2/5 = 40% fail, unanswered = incorrect.
- AI lock: active attempt locks only its owner; submission or expiry releases it.
- Seed integrity: demo accounts and `Demo123!`, ≥20 students, 3 batches, pending and
  approved requests, every approved request linked to a certificate, no duplicate tracks.
- Content: 3 modules, 6 lessons, meaningful copy in all three languages, 5 valid questions.
- PDF: valid `%PDF-` header, >2 KB, title contains the certificate ID, one page.

## Workflow checks run against the built app

| Workflow | Observed result |
|---|---|
| Demo login / role separation | Student, instructor and admin sessions open the correct portal |
| Both catalog cards | Open `/learn/ai-fundamentals` (same canonical course) |
| Sinhala and Tamil lesson copy | Rendered in Noto fonts, no clipping at 1440 px |
| Video playback and progress | 24-second clip plays; server stores watched percent |
| Quiz timer and answers | Countdown runs; selections persist to the attempt |
| Tab-switch warning | Warning banner and count `1` appeared; API recorded it |
| AI during quiz | `POST /api/ai` returned **423** with the lock message |
| Quiz scoring | Submitted attempt scored and stored; review shown; AI restored |
| Duplicate certificate request | Blocked with “already have a pending request” (409) |
| Admin rejection | 200; reason saved and displayed on the student page (400-level paths blocked) |
| Second decision on same request | Blocked with “already been reviewed” (409) |
| Student attempts approval | Blocked with “Only an administrator…” (403) |
| Admin approval | 200, unique ID created, visible to the student |
| PDF download | 200, `%PDF-`, **7,240 bytes**, filename includes the certificate ID |
| Public verification | Shows “Valid certificate” for the approved ID |
| Persistence | State survived refresh and account switching during capture |
| Demo reset | Restored the seeded state; used before and after capture |

## Visual checks (production screenshots)

23 PNG screenshots and one real PDF are in `evidence/screenshots/`. They were produced by
`scripts/capture.mjs` from the production build, not mocked.

Reviewed and fixed during the pass:
- Course artwork now fills its container (`preserveAspectRatio="slice"`) — removed empty bands.
- Video text was re-laid out so the play control does not cover the Ai4All wordmark.
- AI demo answers requested “in Sinhala/Tamil” now use that language’s lesson copy.
- Certificate detail grid alignment corrected.
- Reviewed certificate rows show the recorded 6/6 progress instead of current 0/6.
- Extra “Log out” item added to the sidebar.
- Instructor greeting and pass-count labels corrected.
- Next.js development indicator disabled so it does not appear in screenshots.

Not visually verified: the rendered PDF page (the PDF was validated by file signature,
size, metadata test and download; no PDF renderer was used), dark mode (not built),
assistive-technology output.

## Not tested
- Live Gemini responses: no `GEMINI_API_KEY` was configured. The labelled demo mode was
  tested; a live call remains unverified.
- Screen-reader and full WCAG audit.
- Real devices and browsers other than Chromium.
- Load, concurrency and long-running data growth (single-process JSON store).
- QR scanning from a physical phone (the verification URL was opened directly).
