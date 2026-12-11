# Feature Status

Legend: **Verified functional** (tested end to end) · **Simplified functional** (works,
deliberately reduced) · **Simulated** (synthetic data, no real backend effect) ·
**Preview only** (shown, not operational) · **Deferred**

## Learning
| Feature | Status | Note |
|---|---|---|
| Demo login, role separation, logout | Verified functional | Signed cookie; plain demo passwords |
| Account switching, demo reset | Verified functional | Header menu and sidebar |
| Two catalog cards → one course | Verified functional | Both route to `/learn/ai-fundamentals` |
| Three modules, six lessons | Verified functional | Original synthetic content |
| English / Sinhala / Tamil lesson copy | Verified functional | Titles, descriptions, notes, objectives |
| Per-language progress | Verified functional | 80% lessons + 20% quiz per track |
| Video playback and resume | Simplified functional | 24s generated clip, localStorage position |
| 90% completion threshold | Verified functional | Server stores maximum watched percent |
| Demo "mark complete" control | Simulated | Labelled as a demo control |
| Learning dashboard values | Verified functional | Computed from the shared store |

## Assessment
| Feature | Status | Note |
|---|---|---|
| Five-question quiz, 60% pass | Verified functional | One reusable quiz |
| Timer and auto-submit | Verified functional | 5 minutes |
| Answer persistence | Verified functional | Saved to the attempt on selection |
| Result review and retry | Verified functional | Correct answers revealed after submit |
| Tab-switch warning | Simplified functional | Visibility API only; informational |
| AI lock during quiz | Verified functional | Server returns 423; restored after submit |

## AI
| Feature | Status | Note |
|---|---|---|
| Gemini live replies | Simplified functional | Needs `GEMINI_API_KEY`; not exercised without a key |
| Demonstration answer library | Verified functional | Labelled "Demo mode" |
| Lesson context and language | Verified functional | Notes, language, short history |
| Fallback on AI failure | Verified functional | Labelled demo answer plus note |
| RAG / retrieval | Deferred | Not implemented |

## Certificates
| Feature | Status | Note |
|---|---|---|
| Eligibility enforcement | Verified functional | Server re-checks before request |
| Request and duplicate prevention | Verified functional | Pending/approved blocked per track |
| Admin approve and reject with reason | Verified functional | Persistent shared state |
| Student status update | Verified functional | Certificate page and dashboard |
| PDF with QR and watermark | Verified functional | PDF generated and signature checked |
| Public verification | Verified functional | Reads the approved record |
| Notifications | Simplified functional | In-app only |

## Administration
| Feature | Status | Note |
|---|---|---|
| Overview metrics and charts | Simplified functional | Workflow counts are live; series seeded |
| Students search/filter/details | Simplified functional | Read-only records |
| Courses | Preview only | Read-only; editing deferred |
| Batches | Simulated | Seeded cohorts |
| Assessments table | Simplified functional | Real attempts incl. warnings |
| Analytics | Simulated | Derived from seeded completion dates |
| AI settings | Preview only | Read-only status, no secret display |
| System settings | Simplified functional | Reset works; future toggles marked preview |

## Instructor
| Feature | Status | Note |
|---|---|---|
| Dashboard, courses, students, assessments | Simplified functional | Read-only, reuses student data |

## Deferred
Email/SMS, SSO, MFA, password recovery, payments, mobile apps, production deployment,
advanced proctoring, authoring tools, audit log, WCAG audit.
