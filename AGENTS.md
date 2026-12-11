# Agent Instructions — Ai4All Prototype

## Project intent
Build and maintain a high-fidelity interactive prototype of the proposed Ai4All LMS.
Polish matters more than breadth. Do not add production infrastructure, RAG, vector
stores, payments or enterprise authentication.

## Setup record
- **Obra Superpowers**: installed from https://github.com/obra/superpowers.git at commit
  `22f0b463e7a5e579904dd6211a520321035526f7`. Skills copied to `.agents/skills/`
  (15 skills, including `using-superpowers`, `brainstorming`, `writing-plans`,
  `test-driven-development`, `systematic-debugging`, `verification-before-completion`).
  Read the relevant `SKILL.md` before a matching task. Freebuff does not auto-discover
  them, so read them explicitly.
- **Design reference**: VoltAgent/awesome-design-md at commit `7bbe41f`, Linear entry,
  adapted into `DESIGN.md` for a light institutional navy/blue/teal system.
  Temporary clones are removed after installation.

## Conventions
- Read `DESIGN.md` before UI work. Keep one teal accent and hairline borders.
- All state that crosses accounts goes through `lib/db.ts` and `data/db.json`.
  Never keep certificate, quiz or progress state only in `localStorage`.
- Mutations live in route handlers under `app/api/`. Validate the session and role.
- Business rules live in `lib/progress.ts`, `lib/quiz.ts`, `lib/queries.ts` and have tests.
- Do not present a control that appears to save but does nothing. Mark previews clearly.
- Keep demonstration labels on synthetic content, certificates and analytics.
- Sinhala and Tamil text must use the Noto families and adequate line height.
- Run `npm test`, `npx tsc --noEmit` and a production build before handover.

## Commands
```bash
npm run dev        # http://localhost:3000
npm test           # Vitest logic tests
npx tsc --noEmit   # typecheck
npm run build      # production build
```

## Data and safety
`data/db.json` is generated and gitignored. Reset with the in-app control. Never put
real student data or secrets into the demo store. Do not commit `.env.local`.
