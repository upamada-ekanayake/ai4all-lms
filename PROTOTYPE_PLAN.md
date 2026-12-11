# Ai4All Prototype Plan

## Audience
Management, supervisors and stakeholders who must see the proposed Ai4All learning
platform and judge whether it is worth building.

## Product vision
A multilingual learning platform for artificial intelligence: short guided courses in
English, Sinhala and Tamil, a lesson-aware AI tutor, simple assessment integrity, and
verifiable digital certificates approved by an administrator.

## What the prototype must prove
1. The learning experience feels real and polished.
2. Multilingual study works and progress is per language.
3. The AI assistant is useful and correctly locked during assessments.
4. The certificate workflow runs end to end: eligible → request → approve/reject →
   PDF → public verification, with state that survives refresh and account switching.

## Main screens
Landing page, login/register, student dashboard, catalog, my courses, learning view,
quiz, certificates, AI assistant, profile, help, administrator overview, students,
courses, batches, assessments, certificate management, analytics, AI settings,
system settings, instructor dashboard/courses/students/assessments, public verification.

## Functional workflows
- Demo login, account switching, logout.
- Language-track selection and per-language progress.
- Video completion at 90% (with a labelled demo control for presenters).
- Quiz: answers persist, 5-minute timer, tab-switch warnings, score, pass/fail, review,
  retry, AI blocked server-side (HTTP 423) and restored after submission.
- Certificate: eligibility check, request, admin approve/reject with reason,
  notification, PDF with QR, verification page.
- Demo reset from the sidebar and system settings.

## Simulated or simplified
- Two catalog cards open one canonical course.
- Authentication is a signed cookie over plain seeded passwords.
- Lesson video is a 24-second generated Ai4All clip reused across lessons.
- AI answers use Gemini with lesson notes, or a labelled local demonstration library.
- Analytics series derive from seeded completion dates; other admin pages are read-only.

## Deferred
RAG, vector data, authoring, email, SSO, payments, real proctoring, accreditation,
production deployment, deep accessibility audit.

## Design direction
Linear's restraint, translated to a light institutional navy/blue/teal system. See
`DESIGN.md`. Inter for UI, Noto Sans Sinhala and Noto Sans Tamil for lesson text.

## Architecture
Next.js 15 App Router + TypeScript + Tailwind, route handlers for all mutations, one
JSON data store (`data/db.json`) behind `lib/db.ts`, pdf-lib and qrcode for certificates,
Vitest for logic tests, Playwright for screenshots and viewport checks.

## Demonstration sequence (about 8 minutes)
1. Landing page → demo login as student.
2. Dashboard → open course → switch to Sinhala → play video → ask AI in Sinhala.
3. Start quiz → switch tab for a warning → show AI blocked → submit → review result.
4. Switch to eligible student → request certificate.
5. Switch to admin → approve → copy ID → open PDF and verification.
6. Switch back to student → download certificate.
7. Show admin overview, analytics and instructor view.
8. Refresh, then reset the demo.

## Acceptance criteria
All mandatory workflows above pass in a browser at 1440px; no horizontal overflow at
375/768/1280/1440/1920; Sinhala and Tamil render without clipping; tests pass; genuine
screenshots exist; documentation is complete.
