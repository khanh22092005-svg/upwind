# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Vietnamese IELTS learners (university students and working adults) preparing for Academic Reading and Listening mock tests on laptops (1280×720–1440×900) and smartphones (390×844) during commutes or evening study sessions.
- **Job to be done:** Take a realistic, timed 40-question mock test and immediately understand *why* every wrong or guessed answer missed the mark — without reading long dry answer keys or memorizing internal rubric codes.

## Product Purpose

UpWind IELTS Mock Test turns static IELTS practice tests into an interactive, teacher-guided review room. After submitting, students get a Band estimate, a plain-Vietnamese breakdown of recurring mistake patterns, and guided in-page explanations directly on top of the live passage or transcript.

Success means learners finish a test, actually replay/read the exact evidence for every mistake they made, remember the trap pattern next time, and trust the audio and grading enough to come back for the next mock test.

## Positioning

Unlike static PDF answer keys or generic MCQ quiz apps, UpWind pairs:
- **In-page choreography** (`spotlight`, `laser`, `zoom`) directly over the real exam passage or transcript rather than detached slide decks.
- **Per-choice trap diagnosis in plain Vietnamese** — explaining why the *specific* wrong option the student clicked sounded tempting, with zero raw rubric codes (`T0–T7`, `E1–E6`, `BLANK`).
- **Exact-window Listening replay** — jumping straight to the 5–12 second English exam clip synchronized with the highlighted transcript line and `0.85×` slow replay.
- **Live-stage comic review** — standing animated characters (Cô Anh Thư, Minh, Lan) speaking pre-rendered natural bilingual audio with comic speech bubbles and direct live-stage Q&A (no chat-bubble threads).

## Operating Context

- Static multi-page web app served on Cloudflare Workers (`vite` + `react` 19 + `typescript`).
- Routes in this scope:
  - `/ielts-test/` — Unified IELTS Mock Test Hub (skill filter tabs, saved progress & Band badges).
  - `/listening-test/` — Full 4-part, 40-question IELTS Listening mock test with headphone check, multi-accent English audio, transcript comparison, and voiced coaching.
  - `/reading-test/` — Full 3-passage, 40-question IELTS Academic Reading mock test with split-pane passage highlighter, timer, diagnostic trap map, and voiced coaching.
- Progress persists locally in browser `localStorage` so students can resume or inspect completed results on the Hub without creating an account.

## Capabilities and Constraints

- **Audio constraint:** No browser Web Speech API (`speechSynthesis`). All Vietnamese/bilingual coaching uses pre-rendered **VieNeu-TTS v3 Turbo** MP3s (`Trúc Ly`, `Hải Đăng`, `Đoan Trang`); Listening exam audio uses neural multi-accent **edge-tts** MP3s (`sound-check.mp3`, `part1.mp3`–`part4.mp3`).
- **Terminology constraint:** Never expose internal error codes (`T0–T7`, `E1–E6`, `BLANK`) or competitor/internal tool names (`OpenMAIC`, `YouPass`) in student-facing UI or metadata.
- **Q&A interaction constraint:** Clicking `? Hỏi cô` plays the question and Cô Anh Thư's response live on the main Top Comic Stage — never a chat-bubble sidebar.
- **Scope boundary:** Writing and Speaking labs are planned follow-ups shown as upcoming cards on `/ielts-test/`. `writing-demo/` and `homework/` are separate active surfaces outside mock-test refactoring.

## Brand Commitments

- **Brand:** UpWind IELTS (marine blue sailboat identity, warm Vietnamese mentoring tone).
- **Approved voice & character cast:**
  - **Cô Anh Thư (giáo viên):** `Trúc Ly`
  - **Minh (học viên):** `Hải Đăng`
  - **Lan (học viên):** `Đoan Trang`
- **Social metadata:** Every public page must ship `<link rel="icon" type="image/svg+xml" href="/favicon.svg?v=3" />` and a `1200×630` `public/<page>/social-preview.jpg`.

## Evidence on Hand

- Original 40-question Listening mock test (`src/listening-test/data/part1.ts`–`part4.ts`) with 101 exact turn/question timestamps (`timestamps.json`) and 5 rendered English MP3s (`public/listening-test/exam/`).
- MIT-adapted 40-question Academic Reading mock test (`src/reading-test/data/passage1.ts`–`passage3.ts`, adapted from `sifu-ewu/ielts-reading-mock-test`).
- Full 40-question pre-rendered VieNeu-TTS audio catalogs (`src/reading-test/audio.json`, `src/listening-test/audio.json`).
- Standing/bust flat-vector character cast ported from `/Users/nk/animated-ytb/projects/us-vs-uk-vs-china/cast.py`.

## Product Principles

1. **Teach where the error happened:** Keep the student's eyes on the exact sentence or transcript line that decides the answer.
2. **Name the trap, never the code:** Feedback uses everyday Vietnamese that explains *why* a distractor fooled the ear or eye.
3. **Protect exam focus & prevent accidents:** Timers stay visible on every screen, destructive actions confirm first, and changing playback speed never loses progress.
4. **Equal polish for right and wrong answers:** Correct picks earn brief, voiced reinforcement so full review feels coherent from Q1 to Q40.
5. **Respect mobile physics:** On narrow phones, show one focused pane at a time (`Bài đọc`/`Transcript` ↔ `Câu hỏi`) with a compact collapsible stage.

## Accessibility & Inclusion

- Target **WCAG 2.1 AA** contrast (`≥4.5:1` normal text, `≥3:1` large text and non-text UI indicators).
- Keyboard-operable review (`Space`, `ArrowLeft`, `ArrowRight`, `Escape`), visible focus rings on every input/control, semantic ARIA roles (`radiogroup`, `tablist`, `progressbar`, `aria-live`), and `prefers-reduced-motion` support across CSS animations and scrolling.
- Touch-friendly mobile controls (`≥36–44px` tap targets) and safe-area inset padding (`env(safe-area-inset-*)`).
