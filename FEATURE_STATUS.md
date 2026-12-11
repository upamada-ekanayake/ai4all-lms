# Feature Status

Status is based on the production build on 11 December 2026. “Verified” means the
behaviour was exercised in the running app or by an automated test.

## Verified

| Area | Status | Notes |
|---|---|---|
| Landing page | Verified | Branding, anchors, FAQ details, footer links, responsive layout |
| Demonstration sign-in | Verified | Email/password, one-click roles, collapsible account list, validation, logout |
| Presentation tools | Verified | Account switch, four prepared scenarios, reset, jump links |
| Student dashboard | Verified | Stored progress, language tracks, certificate state, notifications |
| Catalog | Verified | Two entries open the same six-lesson course; one shared-course disclosure |
| Learning view | Verified | Narrated 72s video, 90% coverage, resume, previous/next, completed/current states |
| Language tracks | Verified | English, Sinhala, Tamil copy and independent progress |
| AI assistant | Verified (demo mode) | Lesson context, three languages, Markdown, retry, quiz lock |
| Gemini live path | Implemented, not live-verified | Real request with an invalid key returned a handled 502; no valid key was available |
| Assessment | Verified | 5 questions, timer, navigator, saved answers, confirmation, auto-submit, review, retry |
| AI restriction | Verified | HTTP 423 during an attempt, 200 after submission |
| Certificate workflow | Verified | Request, pending, approve, reject with reason, PDF, verification |
| Admin portal | Verified | Overview, students, courses, batches, assessments, certificates, analytics |
| Instructor portal | Verified | Dashboard, courses, students, assessments |
| PDF certificate | Verified | Real PDF rendered and inspected; QR payload decoded by test |
| Demo reset | Verified | Restores seeded data |

## Simplified

- Authentication: signed cookie, plain seeded passwords, no recovery or MFA.
- One shared six-lesson course behind two catalog entries.
- Video progress is the highest percentage reported by the browser.
- Analytics: historical series derive from seeded dates; current counts read from the store.
- Tab switches are recorded, not prevented.
- Course authoring, batch management and AI settings are read-only previews.

## Simulated

- All people, batches, activity and certificates are synthetic.
- Certificate approval writes to the local store, not a public registry.
- Notifications are in-app only; no email is sent.
- The lesson video is an original locally built explainer with synthetic speech.

## Deferred

- RAG, embeddings or document ingestion.
- SSO, MFA, email, payments, mobile apps, proctoring.
- Hosted database, signed video delivery, deployment and monitoring.
- Full WCAG audit and load testing.
