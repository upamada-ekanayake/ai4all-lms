# Presentation Guide (5–8 minutes)

The demonstration runs from the production build at <http://localhost:3000>.
Reset the data first: **Presentation tools → Reset demo data**. Use Chrome at 1440×900
or a laptop screen; the layout also works at 390px.

## Before you begin

- Start the app: `npm run build && npm start`.
- Keep the **Presentation tools** panel closed during the story; open it only to switch
  accounts or prepare a scenario.
- If no Gemini key is configured, the assistant shows **Demo answers**. Say so once.
- Certificates are demonstration documents, not accredited qualifications.

## The 7-minute flow

1. **Landing (40s).** Show the promise: AI in English, Sinhala and Tamil; one course;
   verifiable certificates. Open **Explore the courses** or scroll to the two cards.
2. **Student dashboard (40s).** Sign in with the Student button. Point out the actual
   stored progress, the language tracks and the single **Continue learning** action.
3. **Learning view (90s).** Open AI Fundamentals. Play the narrated lesson briefly, then
   switch to Sinhala with the language control. Point out lesson notes, objectives and
   Previous/Next navigation. Open **Presentation tools → Mid-course learner** if you need
   a fuller progress view.
4. **AI assistant (40s).** Ask “Give me a simple example”. Show the lesson-aware answer
   and the Demo/Live badge. Mention that access closes during an assessment.
5. **Assessment (60s).** Take the quiz. Show the timer, question navigator, answered
   states and submission confirmation. During the attempt, use **Try to ask the AI
   assistant** to show the server returning 423. Submit and show the score and answer
   explanations.
6. **Certificate request (30s).** Open **Presentation tools → Certificate awaiting
   review**. This prepares a complete track and a pending request for the current
   student.
7. **Administrator approval (60s).** Switch to the Administrator account. Open
   Certificates: compare course completion with the assessment score, select the pending
   row and approve it. Show the certificate ID and the PDF link.
8. **Student certificate (40s).** Switch back to the student (Presentation tools). Open
   My Certificates, download the PDF and show the QR panel. Open the verification page.
9. **Admin overview and instructor (40s).** Show the activity chart, certificate status
   and batch performance. Switch to the Instructor account for the assigned-cohort view.
10. **Close (20s).** Reset the data. State the boundaries: synthetic records, demo
    authentication, no accreditation.

## Testing the QR code with a phone

1. Find the computer's LAN address, for example 192.168.1.2.
2. Set `APP_BASE_URL=http://192.168.1.2:3000` in `.env.local`.
3. Rebuild and start on all interfaces: `npm run build && npx next start -p 3000 -H 0.0.0.0`.
4. Approve a certificate and download its PDF.
5. Connect the phone to the same Wi-Fi network.
6. Scan the QR code in the PDF. The browser should open `http://192.168.1.2:3000/verify/<id>` and show "Valid certificate".
7. An invalid identifier should show "Certificate not found".

Physical phone scanning was not performed in this prototype. Report only a real scan result.

## If something goes wrong

- **AI answers say Demo answers:** no key is configured; this is expected.
- **A live AI error appears:** it names the cause (key, quota, timeout) and offers retry.
  Continue with a lesson that already has a demonstration answer.
- **Wrong data state:** Presentation tools → Reset demo data; sign in again.
- **A scenario button is greyed out:** switch to a student account first.
- **Certificate verification:** open `/verify/AI4ALL-2026-0142` directly as a fallback.

## Accounts

Password for all: `Demo123!`

- `student@demo.ai4all.test` — new learner on the English track
- `learner@demo.ai4all.test` — mid-course
- `eligible@demo.ai4all.test` — ready to request
- `pending@demo.ai4all.test` — request awaiting review
- `approved@demo.ai4all.test` — approved Sinhala certificate
- `instructor@demo.ai4all.test` — instructor portal
- `admin@demo.ai4all.test` — administrator portal
