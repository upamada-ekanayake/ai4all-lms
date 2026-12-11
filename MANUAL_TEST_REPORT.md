# Ai4All LMS Prototype — Manual Test Report

Run date: 11 December 2026 · Environment: Windows 11, Node.js 26.13.1, Next.js 15.5.29,
Chromium 1255, production build at `http://127.0.0.1:3000`.
Evidence: `evidence/manual-testing/` (57 PNG + 1 real PDF + `results.json`).

## Result summary

| Phases | Checks | Passed | Failed | Partial |
|---|---|---|---|---|
| 12 | 78 | 76 | 1 | 1 |

Phase verdicts:

| Phase | Result | Note |
|---|---|---|
| 01 Landing page | **PASS** | Branding, navigation, FAQ, responsive hero |
| 02 Authentication | **PASS** | Invalid login, all roles, logout, role separation |
| 03 Dashboard and catalog | **PASS** | Persistence, shared course, notifications |
| 04 Learning and video | **FAIL (1 defect)** | Seek to end grants completion (BUG-01) |
| 05 Multilingual learning | **PASS** | Independent progress: EN 27%, SI 13%, TA 0% |
| 06 AI assistant | **PARTIAL** | No API key: demo mode only; loading, 3 languages and context pass |
| 07 Quiz and assessment | **PASS** | Fail 0%, pass 60%, timer, AI lock, timeout, confirmation |
| 08 Certificate request | **PASS** | Eligibility, pending, refresh, duplicate blocked |
| 09 Approval and rejection | **PASS** | Approve, reject with reason, student views |
| 10 PDF and verification | **PASS** | Real PDF inspected; valid and invalid IDs; QR payload tested |
| 11 Admin and instructor | **PASS** | Charts, search, read-only pages, role block |
| 12 Responsive and quality | **PASS** | 390/768/1440, no overflow, 0 unexpected console errors, visible focus |

Two low-severity presentation issues and one monitoring issue were also observed
(BUG-02 to BUG-04). They were not fixed, as instructed.

## Bugs and observations (not fixed)

### BUG-01 — Seeking to the end marks a lesson complete · High
- **Page:** Course learning video (`/learn/ai-fundamentals`)
- **Steps:** Open an incomplete lesson, let the video load, drag the seek bar to the end,
  press play for about one second.
- **Expected:** Completion needs 90% actual coverage; a seek should not count as watching.
- **Actual:** The lesson shows **Completed**, the dashboard progress increases, and the
  server stores `watched: 100`. A learner can complete all six lessons without watching.
- **Evidence:** `Phase-04/P04-E04-Lesson-Completed.png`, `P04-E05-Updated-Progress.png`
- **Suggested fix (later):** Advance a coverage counter from `timeupdate` deltas, cap each
  step, ignore jumps larger than about 2 seconds, and require the accumulated coverage to
  reach 90% before `completed`.

### BUG-02 — Refresh during an assessment adds a tab-switch warning · Low
- **Page:** Active quiz
- **Steps:** Start an assessment, answer questions, refresh the page, then leave the tab.
- **Actual:** The reload records an extra warning; the counter reached 2 for one simulated
  visibility event. Staff monitoring data can overstate tab switching.
- **Evidence:** `Phase-07/P07-E03-Tab-Warning.png` (counter 2), `P07-E07-Timeout.png`
  (warnings recorded 1 after the reload).
- **Suggested fix:** Ignore `visibilitychange` during `beforeunload`/reload, or label the
  event as a reload rather than a tab switch.

### BUG-03 — Leftover “no password recovery” copy on login · Low
- **Page:** `/login`
- **Actual:** The helper text still says “no password recovery is available”, although the
  earlier polish brief asked to remove internal limitation copy from the sign-in screen.
- **Evidence:** `Phase-02/P02-E02-Invalid-Login.png`.
- **Suggested fix:** Replace with a neutral demonstration sign-in note.

### BUG-04 — Internal “Demo tip” is visible to students · Low
- **Page:** `/certificates`, pending card
- **Actual:** “Demo tip: switch to the administrator account to approve it.” appears in the
  student-facing interface.
- **Evidence:** `Phase-08/P08-E03-Pending-Request.png`.
- **Suggested fix:** Move the presenter instruction into Presentation tools.

### Observation — Approval is immediate (no confirmation dialog) · Low
Clicking **Approve** issues the certificate at once; only a toast confirms it. The test
plan asks for “approval confirmation”, and a toast exists, but there is no second step and
no undo. Confirm with management whether a confirmation dialog is required.
Evidence: `Phase-09/P09-E02-Approval-Confirmation.png`.

### Observation — PDF link omits the scheme · Low (cosmetic)
The PDF prints `127.0.0.1:3000/verify/AI4ALL-…` without `http://`. The QR payload itself
is the full URL and was verified by unit test. Evidence:
`Phase-10/P10-E02-Actual-PDF.png`.

## Phase detail

### 01 — Landing — PASS (3 checks + 4 screenshots)
“Ai4All” branding, no “Akademia”; header links; FAQ opens; full page, courses and FAQ
captured.

### 02 — Authentication — PASS (7)
Bad password shows “Those details do not match a demonstration account.” All three quick
roles reach their portals. Logout works. A student who opens `/admin` is redirected away;
the screenshot shows the resulting dashboard, not a dedicated “access denied” page.

### 03 — Student dashboard and catalog — PASS (4)
Progress and lesson counts survive refresh. Both catalog cards link to
`/learn/ai-fundamentals`. Notification panel opens.

### 04 — Learning and video — 6 pass, 1 fail
Narration loads (72 s). Partial play stays incomplete. Position resumes after refresh.
Next/Previous change lessons. Seeking to the end **bypasses** the 90% rule (BUG-01), and
the dashboard then shows 2/6 lessons.

### 05 — Multilingual — PASS (3)
Sinhala and Tamil titles render with the correct fonts. English stayed at 2 lessons;
Sinhala rose to 1; Tamil stayed at 0.

### 06 — AI assistant — PARTIAL (8 pass, 1 partial)
No `GEMINI_API_KEY` is configured, so all answers are labelled **Demo answers**. The
loading indicator, Markdown, three languages, lesson context, follow-up history and chip
wrapping pass. The demo answer to the supermarket question is generic; it does not answer
the specific prompt. Live Gemini is **not verified**. Screenshots must not be presented as
live output.

### 07 — Quiz — PASS (12)
Instructions show 5 questions, 5 minutes, 60% pass. Timer counted from 4:57 to 4:55.
Answers and timer survived refresh. Tab warning banner appeared; the visibility event was
simulated because headless Chromium keeps pages visible. AI request returned 423 and the
UI showed it. Confirmation appeared at 4/5 answered. 0% failed; retake 60% passed;
automatically aged attempt (5:40) auto-submitted at 40%. AI returned 200 after submission.

### 08 — Certificate request — PASS (6)
Normal student has no request button and API returns 400. Eligible student (Nethmi) shows
100% and 80%; request becomes pending, survives reload, duplicate returns 409.

### 09 — Approval and rejection — PASS (7)
Admin review showed 100%, 6/6 and 80%; approval issued `AI4ALL-2026-1858` and updated
counts. Kavindu's seeded request was rejected with a reason; he sees the reason and a
“Request again” action.

### 10 — PDF and verification — PASS (3 + file)
Downloaded PDF: 9 KB, `%PDF` header, one A4 landscape page rendered and inspected. Name,
course, dates, 80% score, English track, QR panel and demo disclaimer are legible.
`/verify/AI4ALL-2026-1858` shows “Valid certificate”; `AI4ALL-2026-0000` is invalid.
Physical phone scan was not tested; the printed host is `127.0.0.1`, which a phone cannot
reach.

### 11 — Admin and instructor — PASS (10)
Overview and analytics charts render; student search filtered to Nethmi; courses, batches,
AI settings and system settings load and mark read-only content; assessment warnings are
visible. Instructor portal loads and cannot open `/admin/certificates` (redirected to
`/instructor`).

### 12 — Responsive and quality — PASS (7)
390×844 landing, dashboard, menu, learning, quiz; 768×1024 admin. No horizontal overflow.
Mobile console clean. Keyboard Tab reached 15 controls with a visible outline each time.
Console total: 2 messages, both expected (401 on the deliberate bad login, 423 from the
deliberate AI-lock test); 0 unexpected.

## Screenshot index

All under `evidence/manual-testing/`.

- `Phase-01`: P01-E01-Hero, P01-E02-Full-Page, P01-E03-Courses, P01-E04-FAQ
- `Phase-02`: P02-E01-Login, P02-E02-Invalid-Login, P02-E03-Role-Switch, P02-E04-Access-Denied
- `Phase-03`: P03-E01-Dashboard, P03-E02-Course-Catalog, P03-E03-My-Courses, P03-E04-Notifications
- `Phase-04`: P04-E01-Learning-Interface, P04-E02-Incomplete-Video, P04-E03-Playback-Resume, P04-E04-Lesson-Completed, P04-E05-Updated-Progress
- `Phase-05`: P05-E01-English, P05-E02-Sinhala, P05-E03-Tamil, P05-E04-Language-Progress
- `Phase-06`: P06-E01-AI-English, P06-E02-AI-Sinhala, P06-E03-AI-Tamil, P06-E04-Lesson-Context, P06-E05-AI-Follow-Up
- `Phase-07`: P07-E01-Quiz-Introduction, P07-E02-Active-Quiz, P07-E03-Tab-Warning, P07-E04-AI-Blocked, P07-E05-Failed-Result, P07-E06-Passed-Result, P07-E07-Timeout, P07-E0x-Confirmation
- `Phase-08`: P08-E01-Not-Eligible, P08-E02-Eligible-Student, P08-E03-Pending-Request
- `Phase-09`: P09-E01-Admin-Pending, P09-E02-Approval-Confirmation, P09-E02b-Admin-Approved, P09-E03-Approved-Student, P09-E04-Rejected-Request, P09-E05-Rejection-Reason
- `Phase-10`: P10-E01-Certificate-Preview, P10-E02-Actual-PDF, P10-E03-Valid-Verification, P10-E04-Invalid-Verification, P10-Certificate-AI4ALL-2026-1858.pdf
- `Phase-11`: P11-E01-Admin-Overview, P11-E02-Analytics, P11-E03-Assessment-Monitoring, P11-E04-Instructor-Dashboard
- `Phase-12`: P12-E01-Mobile-Landing, P12-E02-Mobile-Dashboard, P12-E02b-Mobile-Menu, P12-E03-Mobile-Learning, P12-E04-Mobile-Quiz, P12-E05-Tablet-Admin

## 12 screenshots for the management pack

1. `Phase-01/P01-E01-Hero.png`
2. `Phase-03/P03-E01-Dashboard.png`
3. `Phase-04/P04-E01-Learning-Interface.png`
4. `Phase-05/P05-E02-Sinhala.png`
5. `Phase-05/P05-E03-Tamil.png`
6. **Live Gemini:** not available — use `Phase-06/P06-E01-AI-English.png` only if labelled “demo mode”.
7. `Phase-07/P07-E02-Active-Quiz.png`
8. `Phase-07/P07-E04-AI-Blocked.png`
9. `Phase-07/P07-E06-Passed-Result.png`
10. `Phase-09/P09-E02-Approval-Confirmation.png`
11. `Phase-10/P10-E02-Actual-PDF.png`
12. `Phase-10/P10-E03-Valid-Verification.png`

## Method and limits

- Tests drove the running production build with Playwright (Chromium). The app store was
  reset before and after the run.
- Video completion timing was tested by playback and by seeking; the seek path exposed BUG-01.
- The quiz timeout was tested by moving the stored attempt start time to 5:40 before reload.
- The tab-switch handler was triggered with a synthetic `visibilitychange` because headless
  Chromium cannot hide one page behind another; the banner, counter and server write were real.
- Not tested: live Gemini (no key), physical QR scan, real second-monitor tab switching,
  Firefox/Safari/Edge, screen readers, load and concurrency.
- A successful live AI answer must not be claimed until a valid key is configured and the
  request succeeds.
- Bugs were recorded only; no source changes were made during this test run.
