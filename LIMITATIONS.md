# Limitations

This is a clickable product prototype built for stakeholder review. It is not ready for
production use, and it does not hold real learner data.

- **Authentication is demonstration-level.** Passwords are stored in plain text in the
  local seed. The session is a signed cookie with a local secret. There is no email
  verification, OTP, MFA, OAuth, SSO or password recovery.
- **The data store is a local JSON file.** It survives refresh, account switching and
  restarts, but it has no concurrency control beyond single-process writes, no backups
  and no hosted database.
- **Course content is deliberately shared and synthetic.** Two catalog cards open one
  canonical course. There is one six-lesson course, not a content library.
- **Video tracking is simplified.** A 24-second generated clip is reused across lessons.
  Progress is the highest watched percentage reported by the browser. It does not prove
  attention, and the labelled demo control can mark a lesson complete.
- **Assessment integrity is limited.** The prototype records tab switches and shows the
  count to staff. It does not block other applications, take screenshots or detect
  external AI tools.
- **AI uses direct lesson context, not RAG.** The server sends the course title, lesson
  notes, selected language and a short history to Gemini. There is no vector store, no
  document ingestion and no embedding model. Without a key, answers come from a labelled
  demonstration library and are not live AI output.
- **Certificates are demonstration artefacts.** They carry a demonstration watermark and
  are not accredited qualifications. The verification page reads the local store rather
  than a signed public registry.
- **PDF text uses standard Latin fonts.** Sinhala and Tamil names or course titles would
  need an embedded Unicode font; the seeded certificate data is Latin.
- **Analytics are partly simulated.** Workflow counts come from the shared store, but
  historical series are derived from seeded dates. They do not represent real institutional
  performance.
- **Scope.** There is no email delivery, payment, authoring, mobile app, audit log,
  enterprise reporting or deployment pipeline. A WCAG audit and load testing were not
  performed.

Production use requires real identity, a hosted database with migrations, signed video
delivery, durable certificate storage, email, monitoring, privacy review and a full
accessibility and security assessment.
