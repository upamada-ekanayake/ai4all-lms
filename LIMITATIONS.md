# Limitations

This is a polished interactive prototype for stakeholder review. It is not ready for
production, and it holds no real learner data.

- **Authentication is demonstration-level.** Passwords are stored in plain text in the
  local seed. The session is a signed cookie with a local secret. There is no email
  verification, OTP, MFA, OAuth, SSO or password recovery.
- **The data store is a local JSON file.** It survives refresh, account switching and
  restarts, but has no concurrency control beyond single-process writes, no backups and
  no hosted database.
- **Course content is deliberately shared and synthetic.** Two catalog cards open one
  canonical six-lesson course. There is no content library or authoring workflow.
- **Video is illustrative.** A 72-second narrated explainer is reused across lessons.
  Progress is the highest watched percentage reported by the browser; it does not prove
  attention. The presentation shortcut can mark a track complete.
- **Assessment integrity is limited.** Tab switches are recorded and shown to staff. The
  prototype does not block other applications, take screenshots or detect external AI
  tools. Warnings are informational and never fail a student automatically.
- **AI uses direct lesson context, not RAG.** The server sends the course, module, lesson
  notes, objectives, selected language and a short history to Gemini. There is no vector
  store or document ingestion. Without a key, answers come from a labelled demonstration
  library. A live request has not been verified successfully because no valid key was
  available; the invalid-key, rate-limit, timeout, model and network paths are handled in
  code, and the invalid-key path was exercised against the real API.
- **Certificates are demonstration artefacts.** They carry a demonstration watermark and
  are not accredited qualifications. Verification reads the local store, not a signed
  public registry. The seeded records use Latin names; the PDF uses standard PDF fonts,
  so Sinhala or Tamil names in the PDF need an embedded Unicode font in production.
- **Long names** shrink and wrap to two lines. A name longer than about 60 characters may
  still need a different certificate layout.
- **QR scanning** from a physical phone was not tested. The QR encodes
  `APP_BASE_URL/verify/<id>` (or the request host) and the payload is unit-tested. A phone
  can only reach a locally hosted app when it uses the machine's network address.
- **Analytics are partly simulated.** Workflow counts come from the store, but weekly
  series come from seeded dates. They do not represent institutional performance.
- **Scope.** No email delivery, payments, authoring, mobile app, audit log or deployment
  pipeline. A full WCAG audit and load testing were not performed.

Production use requires real identity, a hosted database with migrations, signed video
delivery, durable certificate storage, email, monitoring, privacy review and a complete
accessibility and security assessment.
