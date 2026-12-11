# Feature status — Ai4All LMS prototype

| Area | Status | Notes |
|---|---|---|
| Landing page and public navigation | Verified | Manual and responsive checks passed. |
| Authentication and roles | Verified | Student, instructor and administrator flows; unauthorized access blocked. |
| Student dashboard and catalog | Verified | Progress persists after refresh. |
| Course learning interface | Verified | Lesson navigation and video controls work. |
| Video completion integrity | Fixed and verified | Unique coverage tracking now prevents seek-to-end completion. |
| Multilingual learning | Verified | English, Sinhala and Tamil progress is independent. |
| AI assistant demo mode | Verified | Labelled demonstration answers. |
| Live Gemini integration | Verified | Live mode tested with the configured key on 2026-12-11. |
| Assessment integrity | Verified with minor fix | Refresh no longer increments the tab-switch counter. |
| Certificate request workflow | Verified | Ineligible, eligible, duplicate and rejection cases pass. |
| Administrator approval | Verified with improvement | Confirmation dialog added before issue. |
| PDF certificate and QR | Verified | Full verification URL and clickable link included. |
| Admin and instructor portals | Verified | Charts, search, filters and read-only pages. |
| Responsive design | Verified | 390px, 768px, 1280px, 1440px, 1920px layouts checked; admin and instructor pages included. |
| Assessment score labels | Verified | Current best scores are separated from historical request snapshots. |
| Passed/Failed terminology | Verified | Assessment results use Passed/Failed; certificate requests use Pending/Approved/Rejected. |
| Live Gemini integration | Verified | Live request returned a successful answer on 2026-12-11. |
| QR base URL | Supported | APP_BASE_URL configures a network-accessible verification URL. |