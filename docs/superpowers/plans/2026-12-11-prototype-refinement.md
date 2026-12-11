# Prototype Refinement Plan (11 December 2026)

> Execution: native, in session. Build on branch `prototype/refinement` from `prototype/ai4all`.

**Goal:** Turn the working Ai4All prototype into a presentation-ready product with honest demo boundaries.

**Approach:** Keep the stack and data model. Remove repeated demo labels from working screens; collect demo controls in one tools panel; localise the learning, assistant and assessment surfaces; replace the placeholder clip with a narrated explainer; harden Gemini error paths; redesign the certificate PDF; fix the activity chart at its data source.

## Task order

1. Plan + inspect (this document).
2. Demo tools panel and scenario API; remove duplicate labels from app shell, dashboard, catalog, learning header.
3. Landing branding, hero, course art, disclosures.
4. Login collapsible accounts, validation, remove non-working remember control.
5. Learning strings (EN/SI/TA), lesson navigation and states, AI panel markdown/retry, remove demo shortcut from player.
6. New narrated explainer video (`public/media/ai4all-explainer.mp4`) + poster.
7. Assessment localised instructions and answer explanation polish (navigator and confirmation exist).
8. Gemini: richer lesson context, language-pinned prompt, error mapping, retry.
9. Certificate PDF redesign; render PDF to PNG through Chromium; QR decode test; long-name test.
10. Analytics: spread seeded completion dates across eight weeks; label seeded vs live; certificate status card.
11. Tests, build, browser capture to `evidence/screenshots/final/`, docs, final report.

## Constraints

- No production auth, email, database server or RAG.
- All synthetic data stays labelled in the demo guide, tools panel, certificate and footer.
- Live Gemini cannot be claimed tested without a real successful request.
