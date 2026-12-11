# Management Demonstration Guide

Target time: 8–10 minutes. Start the app with `npm run dev` and open
<http://localhost:3000>. Use 1440px or wider for the main walkthrough.

## Before the meeting
1. Open the app and sign in once to confirm it runs.
2. Click **Reset demo data** (sidebar) so requests and certificates are in the seeded state.
3. Optional: set `GEMINI_API_KEY` in `.env.local` and restart to show live AI. Without it,
   the panel clearly shows **Demo mode** — that is expected and acceptable.

## Script

### 1. Landing page — 45 s
Show the value proposition, the two featured courses, the language strip and the
certificate section. Click **Sign in**.

### 2. Login — 20 s
Point out the three one-click role buttons and the seven demonstration accounts.
Click **Continue as Student**.

### 3. Student dashboard — 45 s
Read the progress, lessons, assessment and certificate cards. Note that the numbers
come from one shared record.

### 4. Course and languages — 2 min
Open **Browse Courses** → either card → the same **AI Fundamentals** course opens
(shared demo course label). In the header, switch **EN → SI → TA**. Show the Sinhala
and Tamil lesson titles, notes and objectives. Play the 24-second sample video. The
labelled demo control can mark a lesson complete for time.

### 5. AI assistant — 1 min
Open the assistant panel or **AI Assistant** in the sidebar. Ask **“Explain this in
Sinhala”**. Point out the mode badge (`Live Gemini` or `Demo mode`) and the lesson
context. Say that the assistant receives the lesson notes and language, not a RAG index.

### 6. Assessment — 1.5 min
Click **Take quiz** → start. Show the timer. Switch to another tab and return: a warning
appears and the count rises. Click **Try to ask the AI assistant**: the server answers
423 and the panel explains the lock. Answer the questions and submit. Show the score,
pass/fail and answer review, and note that AI access returns.

### 7. Certificate request — 1 min
Use **Switch demo → Eligible for certificate** (Nethmi Rajapaksa). Open **My
Certificates**, show 100% eligibility and click **Request certificate**. The status
becomes **Pending** and the request appears in the admin queue.

### 8. Administrator approval — 1.5 min
**Switch demo → Administrator**. Open **Certificates**. Show the pending count, the
student's progress and score, then click **Approve**. Point out the new certificate ID,
the PDF link and the verification link. The toast confirms the state change.
(Use **Reject** with a reason to demonstrate the rejection path.)

### 9. Student result, PDF and verification — 1 min
**Switch demo → Pending certificate** (Kavindu) or back to Nethmi. Open **My
Certificates**, download the PDF, then open **Verify certificate**. The public page shows
**Valid certificate** with the ID, course, recipient, dates and demonstration label.

### 10. Admin and instructor overview — 1 min
Return to the administrator account: overview, students, batches, analytics, AI settings.
Then **Switch demo → Instructor** and show the assigned batches and results.

### 11. Persistence and reset — 30 s
Refresh the browser, or switch accounts again: the request and certificate remain. End
with **Reset demo data** to return to the seeded state.

## Quick answers
- **Why is the AI in demo mode?** No `GEMINI_API_KEY` is configured. The answers are
  predefined and labelled; the rest of the prototype works normally.
- **Why is the certificate not accredited?** It is a demonstration artefact with a
  watermark and synthetic data.
- **Can a student approve their own certificate?** No. Approval requires the admin role
  and is enforced on the server.
- **QR on a phone?** The code uses the app host. Use the machine's network address
  (`http://192.168.x.x:3000`) and keep both devices on the same network.
