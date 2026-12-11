# Ai4All — Design System

Adapted from the **Linear** design reference in VoltAgent/awesome-design-md
(reference commit `7bbe41f`), translated from a dark marketing canvas into a light
institutional learning system. The principles kept from the reference: one restrained
accent, a surface ladder carried by hairline borders, aggressive negative tracking on
display type, 8px buttons, dense but calm layouts, and product UI as the hero.

## 1. Visual theme

A quiet, confident institutional product. White paper surfaces, deep navy navigation,
one teal signal colour. Nothing decorative that does not carry meaning. The interface
should read as software an education ministry or university could buy: precise,
readable, unhurried.

- Density: comfortable, not airy. Card padding 16–24px. Section gap 20–32px.
- Hierarchy comes from type weight and surface, not colour.
- Shadows are shallow and rare. Borders do the structural work.
- No gradients on large surfaces, except the hero and a few narrative cards.

## 2. Colour

| Token | Value | Role |
|---|---|---|
| navy-950 | `#0d182a` | Sidebar, certificate canvas, course header |
| navy-900 | `#16243c` | Headings |
| navy-800 | `#1e3150` | Primary button, active nav |
| navy-700 | `#2a4269` | Primary hover, chart ink |
| navy-100/50 | `#e6ecf5` / `#f3f6fb` | Quiet fills, selected rows |
| teal-600 | `#1a7b71` | Success and AI action |
| teal-500 | `#26998c` | Accent dots, active progress |
| teal-300 | `#7bd1c6` | Accent on dark |
| canvas | `#f6f8fb` | Page background |
| ink / muted / subtle / faint | `#101828` / `#475467` / `#667085` / `#98a2b3` | Text ladder |
| line / line-strong | `#e4e7ec` / `#d0d5dd` | Hairlines |
| success / warning / danger | emerald-600 / amber-500 / red-500 | Status only |

Rules: teal is scarce. Use it for AI, success and the single accent on dark panels.
Never use teal as a page background. Amber marks demonstration labels.

## 3. Typography

- Family: **Inter** (`--font-inter`), with **Noto Sans Sinhala** and **Noto Sans Tamil**
  loaded for multilingual lesson text. Sinhala/Tamil use 1.75 line height to avoid clipping.
- Display: 24–34px, weight 600, tracking −0.03em. Hero up to 52px.
- Headings: 14–18px, weight 600, tracking −0.02em.
- Body: 13–14px, line height 1.6–1.75. Small: 11–12px. Caption: 10–10.5px.
- Uppercase eyebrows: 10–12px, weight 600, tracking 0.12–0.2em.
- Numbers in tables use tabular figures.

## 4. Components

- **Button**: 8px radius, height 32/40/44px. Primary navy, secondary white with
  line-strong border, outline, ghost, teal (AI/approve), danger (reject).
- **Card**: white, 12px radius, 1px `line` border, `shadow-card` (`0 1px 2px`).
  Hover lift only on clickable cards.
- **Badge**: pill, 11px, ring-1 inset. Tones: neutral, navy, teal, success, warning,
  danger, info.
- **Table**: 11px uppercase header on `#f9fafb`, 12px rows, divide-y hairlines,
  hover `#fbfcfe`. No zebra stripes.
- **Input**: 40px height, 8px radius, focus ring 2px navy-200 plus navy-400 border.
- **Sidebar**: navy-950, 248px, 13.5px links, teal icon at 50% when active, white/10 fill.
- **Certificate**: white A4 landscape with navy frame, two-column detail grid, QR
  verification panel, signature rules and a pale diagonal demonstration watermark behind
  the text. Completion date, issue date, score and language are separate fields.
- **Presentation tools**: floating pill at the bottom right, opening a 380px drawer with
  prepared scenarios, demo accounts, jump links and reset. Never shown inside an active
  quiz.
- **Charts**: Recharts, 1px horizontal grid `#eef1f6`, navy area, teal second series,
  no vertical grid, 10px tick labels.

## 5. Layout

- App shell: fixed 248px sidebar ≥1024px; drawer below. Header 64px sticky.
- Content max-width 1440px, page padding 16px mobile / 32px desktop.
- Learning view: 264px module rail · fluid lesson · 360px assistant at ≥1280px.
- Grids: 4-up stats at ≥1280px, 2-up at ≥640px, 1-up mobile.
- Spacing scale: 4, 8, 12, 16, 20, 24, 32, 48, 64.
- Certificate page and verification use centred narrow columns.

## 6. Depth

Use the surface ladder: canvas → white card → `#fbfcfe` inset. Borders, not shadows,
separate nested surfaces. `shadow-card` for base cards, `shadow-lift` only for menus,
dropdowns and hover states.

## 7. Do / Don't

Do: keep one accent, align tables to a consistent grid, show one discreet global
prototype indicator, use sentence case, put numbers in tabular figures, keep empty states
actionable. Demonstration controls belong in the Presentation tools panel, not in the
learning surface.

Don't: add a second accent, use lorem ipsum, oversize headings beyond 34px in the app,
round buttons to pills (except badges/tabs), use pure black, use gradients for decoration
where a hairline works, build a control that does nothing.

## 8. Responsive

Breakpoints: 640, 768, 1024, 1280, 1440, 1920. Tap targets ≥ 40px, 44px on touch.
Tables scroll inside their card; never create page-level horizontal overflow.
Sinhala and Tamil text wraps, never clips. Charts keep a minimum 180px height.

## 9. Accessibility

Visible focus ring on every interactive element, labelled form fields, `aria` on progress
and dialogs, sufficient contrast (ink on white, white on navy-800+), keyboard-operable
menus and quiz options. Colour is never the only status signal: a dot and a label appear
together.

## 10. Agent prompts

- "Build a dashboard card with a 13px label, a 26px semibold value, a 11px hint and a
  4px teal icon tile."
- "Use the navy-950 sidebar, white content, hairline borders, and teal only for the
  active icon and AI actions."
- "Show one small Prototype marker in the header. Put demo controls in Presentation
  tools, not on the page."
