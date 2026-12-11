# Limitations — Ai4All LMS prototype

- This is a demonstration prototype with synthetic data. It is not a production LMS.
- The local JSON store is not suitable for concurrent users or production scale.
- Browser playback tracking measures reported playback intervals. It does not prove student attention and is not fully tamper-proof.
- Tab-switch detection cannot reliably distinguish every browser lifecycle event; refresh handling is best-effort.
- Live Gemini availability depends on the configured key and Google service status.
- Physical phone QR scanning was not tested; the QR payload and configurable APP_BASE_URL were verified by code and URL checks.
- Password recovery is not implemented.
- Some analytics are read-only demonstration views.