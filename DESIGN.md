---
name: UpWind IELTS Mock Test
description: Calm marine exam-room workspace with an expressive comic-stage coaching layer for Vietnamese IELTS learners.
colors:
  brand-blue: "#004b9b"
  brand-navy: "#0f3264"
  brand-sky: "#6ac5e8"
  brand-soft: "#eaf6fc"
  accent-orange: "#c2410c"
  accent-orange-hover: "#9a3412"
  accent-orange-soft: "#fff1e6"
  accent-green: "#137343"
  accent-green-soft: "#e8f6ee"
  accent-amber: "#9a4b00"
  accent-amber-soft: "#fff4d6"
  accent-purple: "#6b21a8"
  accent-purple-soft: "#f3e8ff"
  surface-bg: "#f6faff"
  surface-card: "#ffffff"
  surface-tint: "#f2f7fc"
  border-line: "#d7e3ef"
  text-ink: "#1c283a"
  text-muted: "#4d5d73"
  icon-muted: "#5b7085"
typography:
  ui:
    fontFamily: "Nunito, system-ui, -apple-system, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.5
  passage:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.8
  heading:
    fontFamily: "Nunito, system-ui, -apple-system, sans-serif"
    fontSize: "1.65rem"
    fontWeight: 900
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  label:
    fontFamily: "Nunito, system-ui, -apple-system, sans-serif"
    fontSize: "11.5px"
    fontWeight: 800
    lineHeight: 1.3
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "20px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.brand-blue}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-primary-hover:
    backgroundColor: "{colors.brand-navy}"
  button-accent:
    backgroundColor: "{colors.accent-orange}"
    textColor: "{colors.surface-card}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  card-surface:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.text-ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
  badge-tag:
    backgroundColor: "{colors.brand-soft}"
    textColor: "{colors.brand-blue}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 10px"
---

## Overview

UpWind IELTS uses a **"Warm Exam Desk + Live Comic Stage"** aesthetic: clean, low-glare marine paper surfaces (`#f6faff` / `#ffffff`) for focused reading and listening, contrasted by an expressive top coaching stage with standing vector characters (Cô Anh Thư, Minh, Lan) and crisp comic speech bubbles during review.

## Colors

- **Primary (UpWind Marine):** `brand-blue` (`#004b9b`) and `brand-navy` (`#0f3264`) drive active states, primary buttons, and headings. `brand-soft` (`#eaf6fc`) supports quiet info chips and active passage tint.
- **Semantic Accents (WCAG 2.1 AA verified ≥4.5:1 on white):**
  - `accent-orange` (`#c2410c`, 5.17:1) for spotlight evidence, Minh's speaker label, wrong-pick rings, and urgent replay CTAs.
  - `accent-green` (`#137343`, 5.33:1) for correct answers, Lan's speaker label, and ready status tags.
  - `accent-amber` (`#9a4b00`) for flagged questions, subtle warnings, and secondary speakers.
  - `accent-purple` (`#6b21a8`) for student Q&A emphasis.
- **Neutrals:** `surface-bg` (`#f6faff`), `surface-card` (`#ffffff`), `surface-tint` (`#f2f7fc`), `border-line` (`#d7e3ef`), `text-ink` (`#1c283a`), `text-muted` (`#4d5d73`).

## Typography

- **UI & Headings:** `Nunito` (600–900) keeps Vietnamese diacritics friendly, open, and crisp at small control sizes. Minimum functional label size is `11.5px` (never `<11px`).
- **Reading Passages:** `Lora` (400–600) provides editorial serif rhythm at `1.8` line-height and `65–75ch` comfortable measure.
- **Headings:** Always `text-wrap: balance`; never place eyebrow/kicker pills above headings.
- **Numerals:** Use `font-variant-numeric: tabular-nums` on timers, scores, timestamps, and palette badges.

## Layout

- **Light-mode declared:** `color-scheme: light` on `:root`.
- **Desktop (`≥768px` / `≥900px`):** Split-pane live test DOM (`.rt-split`) with draggable/keyboard-operable separator, fixed `54px` top header, and fixed `52px` bottom question palette.
- **Mobile (`<768px`):**
  - Compact responsive header keeps logo (`← Đề`), timer, and `Nộp` always visible inside `390px` width without horizontal overflow.
  - Review mode defaults to a **single-focus tabbed layout** (`Bài đọc`/`Transcript` ↔ `Câu hỏi`) paired with a compact collapsible coaching stage.
  - Fixed bars honor `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.

## Elevation & Depth

- **Single elevation rule:** Declare depth *once* per surface — use either a crisp `1px–1.5px` border **or** a soft offset shadow (`0 10px 26px rgba(15, 50, 100, 0.08)`), never both on the same standard card.
- **Comic Stage exception:** Speech bubbles on the Top Comic Stage deliberately use crisp `2px solid #0f3264` ink borders with a `3px 3px 0` hard comic offset shadow matching the flat-vector cast.

## Shapes

- Cards and primary containers use `12px–16px` border radius (`--uw-r-lg: 16px`, `--uw-r-md: 12px`).
- Small buttons, tags, and status chips use `999px` pill or `8px` soft square radii.
- Flagged palette indicators use a top-right corner dot (`::after`) instead of a bottom inset side-tab stripe.

## Components

- **Brand & Navigation Header:** `<a href="/ielts-test/">` with UpWind sailboat mark + `← Đề` label, Part/Passage tabs, font-size scaler (hidden on narrow mobile), tabular countdown timer, and `Nộp bài` (with confirmation when blanks/flags remain).
- **Top Comic Stage:** Standing animated cast (`AnimatedAvatar`), comic speech bubble with speaker tail, separated Function Box (Primary playback: `‹`, `▶`, `›`, `? Hỏi cô`; Secondary tools: `Tiếng`, `Đèn`, `1×`, `▴`), and live-stage Q&A view (no chat bubbles).
- **Audio Replay & Transcript Sync:** Cached persistent `HTMLAudioElement` per part, independent `playbackRate` adjustment, `{ key, rate }` active indicator on `1×`/`0.85×` clip buttons, and inline retry banner on media load errors.
- **Iconography:** Single-weight (`strokeWidth="2"`) inline SVG icons from `src/ielts-test/shared/Icons.tsx` — zero emoji icons in UI chrome.

## Do's and Don'ts

- **Do** use shared CSS tokens from `src/ielts-test/shared/tokens.css` across all mock-test pages.
- **Do** preserve `≥4.5:1` contrast for normal text and visible `:focus-visible` rings on all controls and inline blanks.
- **Do** honor `prefers-reduced-motion` in both CSS transitions/animations and JS `scrollIntoView`.
- **Don't** place eyebrow/kicker pills above headings or nest bordered cards inside bordered cards.
- **Don't** use raw internal rubric codes (`T0–T7`, `E1–E6`, `BLANK`) or emoji glyphs as UI icons.
- **Don't** add chat-bubble sidebars for `? Hỏi cô`.
