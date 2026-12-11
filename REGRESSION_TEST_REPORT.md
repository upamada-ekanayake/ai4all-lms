# Regression test report — Ai4All LMS prototype

## Automated tests

- `npm test`: 5 test files, 45 tests passed.
- `npm run typecheck`: passed.
- `npm run build`: passed.

## Covered areas

- Playback coverage merging, duplicate prevention and 90% threshold.
- Invalid or manipulated progress requests rejected.
- Certificate eligibility from verified completion records.
- Quiz scoring, timer persistence, answer persistence and AI lock.
- Certificate request, duplicate rejection, approval and rejection.
- PDF generation and verification.
- Authentication and role restrictions.

## Browser checks

- Login page, student certificate page, admin approval dialog, live Gemini response and verification page screenshots captured in `evidence/regression-testing/`.
- Responsive and console checks were reported in `MANUAL_TEST_REPORT.md`.

## Live Gemini

- `/api/ai` reports live mode with model `gemini-flash-lite-latest`.
- A live English answer was received successfully.