#!/usr/bin/env node
// 1-command IELTS Mock Test scaffolder & validator for /reading-test/ and /listening-test/.
//
// Usage:
//   Scaffold a new test folder + register in registry.ts:
//     node tools/ielts-test/new-test.mjs --skill reading --slug test-2 --title "IELTS Academic Reading · Full Mock Test #2"
//     node tools/ielts-test/new-test.mjs --skill listening --slug test-2 --title "IELTS Listening · Full Mock Test #2"
//
//   Validate test data completeness before rendering audio:
//     node tools/ielts-test/new-test.mjs --validate --skill reading --slug test-1
//     node tools/ielts-test/new-test.mjs --validate --skill listening --slug test-1

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "../..");
const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);

const skill = opt("--skill");
const slug = opt("--slug") ?? "test-1";
const titleArg = opt("--title");
const validateMode = args.includes("--validate");

if (skill !== "reading" && skill !== "listening") {
  console.error("Usage: node tools/ielts-test/new-test.mjs [--validate] --skill reading|listening --slug <slug>");
  process.exit(1);
}

if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
  console.error(`Invalid --slug "${slug}". Use lowercase alphanumeric + hyphens (e.g. test-2).`);
  process.exit(1);
}

function readingDataDir(s) {
  return s === "test-1" ? path.join(ROOT, "src/reading-test/data") : path.join(ROOT, "src/reading-test/tests", s);
}

function listeningDataDir(s) {
  return s === "test-1" ? path.join(ROOT, "src/listening-test/data") : path.join(ROOT, "src/listening-test/tests", s);
}

async function validateReading(s) {
  const dir = readingDataDir(s);
  const errs = [];
  const p1 = await import(pathToFileURL(path.join(dir, "passage1.ts")).href);
  const p2 = await import(pathToFileURL(path.join(dir, "passage2.ts")).href);
  const p3 = await import(pathToFileURL(path.join(dir, "passage3.ts")).href);

  const passages = [p1.PASSAGE_1, p2.PASSAGE_2, p3.PASSAGE_3].filter(Boolean);
  const groups = [
    ...(p1.PASSAGE_1_GROUPS ?? []),
    ...(p2.PASSAGE_2_GROUPS ?? []),
    ...(p3.PASSAGE_3_GROUPS ?? []),
  ];
  const questions = groups.flatMap((g) => g.questions ?? []);

  if (passages.length !== 3) errs.push(`Expected 3 passages, found ${passages.length}`);

  const evInPassages = new Set();
  const paraIds = new Set();
  for (const p of passages) {
    for (const para of p.paragraphs ?? []) {
      paraIds.add(para.id);
      for (const seg of para.segments ?? []) {
        if (seg && typeof seg === "object" && seg.evId) evInPassages.add(seg.evId);
      }
    }
  }

  const seenNums = new Set();
  for (const q of questions) {
    if (seenNums.has(q.number)) errs.push(`Duplicate question number ${q.number}`);
    seenNums.add(q.number);
    if (!Array.isArray(q.answer) || q.answer.length === 0 || !String(q.answer[0] ?? "").trim()) {
      errs.push(`Q${q.number}: missing answer`);
    }
    if (!q.evidenceId) errs.push(`Q${q.number}: missing evidenceId`);
    else if (!evInPassages.has(q.evidenceId)) errs.push(`Q${q.number}: evidenceId "${q.evidenceId}" not found in passage segments`);
    if (q.evidenceParaId && !paraIds.has(q.evidenceParaId)) {
      errs.push(`Q${q.number}: evidenceParaId "${q.evidenceParaId}" not found`);
    }
    if (!q.evidenceQuote?.trim()) errs.push(`Q${q.number}: missing evidenceQuote`);
    if (!q.coreExplanation?.locateLine?.trim() || !q.coreExplanation?.answerLine?.trim()) {
      errs.push(`Q${q.number}: incomplete coreExplanation`);
    }
    if (!q.wrongByChoice?.BLANK || !q.wrongByChoice?.DEFAULT) {
      errs.push(`Q${q.number}: wrongByChoice must include BLANK and DEFAULT`);
    }
    if (!Array.isArray(q.studentQA) || q.studentQA.length === 0) {
      errs.push(`Q${q.number}: missing studentQA`);
    }
  }

  for (let n = 1; n <= 40; n++) {
    if (!seenNums.has(n)) errs.push(`Missing question Q${n}`);
  }

  if (errs.length) {
    console.error(`Reading "${s}" validation failed (${errs.length} issues):`);
    for (const e of errs.slice(0, 30)) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`Reading "${s}" OK: ${passages.length} passages, ${questions.length}/40 questions, all evidence & Q&A verified.`);
}

async function validateListening(s) {
  const dir = listeningDataDir(s);
  const errs = [];
  const p1 = await import(pathToFileURL(path.join(dir, "part1.ts")).href);
  const p2 = await import(pathToFileURL(path.join(dir, "part2.ts")).href);
  const p3 = await import(pathToFileURL(path.join(dir, "part3.ts")).href);
  const p4 = await import(pathToFileURL(path.join(dir, "part4.ts")).href);

  const parts = [p1.PART_1, p2.PART_2, p3.PART_3, p4.PART_4].filter(Boolean);
  const groups = [
    ...(p1.PART_1_GROUPS ?? []),
    ...(p2.PART_2_GROUPS ?? []),
    ...(p3.PART_3_GROUPS ?? []),
    ...(p4.PART_4_GROUPS ?? []),
  ];
  const questions = groups.flatMap((g) => g.questions ?? []);
  const tsPath = path.join(dir, "timestamps.json");
  const ts = fs.existsSync(tsPath) ? JSON.parse(fs.readFileSync(tsPath, "utf8")) : {};

  if (parts.length !== 4) errs.push(`Expected 4 parts, found ${parts.length}`);

  const turnIds = new Set();
  const evInTurns = new Set();
  for (const part of parts) {
    for (const turn of part.turns ?? []) {
      turnIds.add(turn.id);
      for (const seg of turn.segments ?? []) {
        if (seg && typeof seg === "object" && seg.evId) evInTurns.add(seg.evId);
      }
    }
  }

  const seenNums = new Set();
  for (const q of questions) {
    if (seenNums.has(q.number)) errs.push(`Duplicate question number ${q.number}`);
    seenNums.add(q.number);
    if (!Array.isArray(q.answer) || q.answer.length === 0 || !String(q.answer[0] ?? "").trim()) {
      errs.push(`Q${q.number}: missing answer`);
    }
    if (!q.evidenceId) errs.push(`Q${q.number}: missing evidenceId`);
    else if (!evInTurns.has(q.evidenceId)) errs.push(`Q${q.number}: evidenceId "${q.evidenceId}" not found in transcript turns`);
    if (!q.evidenceTurnId || !turnIds.has(q.evidenceTurnId)) {
      errs.push(`Q${q.number}: invalid evidenceTurnId "${q.evidenceTurnId}"`);
    }
    if (!q.evidenceQuote?.trim()) errs.push(`Q${q.number}: missing evidenceQuote`);
    if (!q.coreExplanation?.locateLine?.trim() || !q.coreExplanation?.answerLine?.trim()) {
      errs.push(`Q${q.number}: incomplete coreExplanation`);
    }
    if (!q.wrongByChoice?.BLANK || !q.wrongByChoice?.DEFAULT) {
      errs.push(`Q${q.number}: wrongByChoice must include BLANK and DEFAULT`);
    }
    if (!Array.isArray(q.studentQA) || q.studentQA.length === 0) {
      errs.push(`Q${q.number}: missing studentQA`);
    }
    if (Object.keys(ts).length > 0 && !ts[`q${q.number}`]) {
      errs.push(`Q${q.number}: missing timestamps.json entry q${q.number}`);
    }
  }

  for (let n = 1; n <= 40; n++) {
    if (!seenNums.has(n)) errs.push(`Missing question Q${n}`);
  }

  if (errs.length) {
    console.error(`Listening "${s}" validation failed (${errs.length} issues):`);
    for (const e of errs.slice(0, 30)) console.error(`  - ${e}`);
    process.exit(1);
  }
  console.log(`Listening "${s}" OK: ${parts.length} parts, ${questions.length}/40 questions, all turns & timestamps verified.`);
}

function registerInRegistry(regPath, s) {
  const src = fs.readFileSync(regPath, "utf8");
  if (src.includes(`"${s}":`)) return false;
  const updated = src.replace(
    /const LAZY_TESTS:[^=]*=\s*\{/,
    (m) => `${m}\n  "${s}": () => import("./${s}"),`,
  );
  if (updated === src) {
    throw new Error(`Could not locate LAZY_TESTS map in ${regPath}`);
  }
  fs.writeFileSync(regPath, updated, "utf8");
  return true;
}

function scaffoldReading(s, title) {
  const dir = readingDataDir(s);
  if (fs.existsSync(dir)) {
    console.error(`Directory already exists: ${dir}`);
    process.exit(1);
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "audio.json"), "{}\n", "utf8");
  fs.writeFileSync(
    path.join(dir, "index.ts"),
    `import type { ReadingTest } from "../../types";
import audioMapJson from "./audio.json";
import { PASSAGE_1, PASSAGE_1_GROUPS } from "./passage1";
import { PASSAGE_2, PASSAGE_2_GROUPS } from "./passage2";
import { PASSAGE_3, PASSAGE_3_GROUPS } from "./passage3";

export const READING_TEST: ReadingTest = {
  id: "ielts-reading-${s}",
  slug: "reading-test",
  title: ${JSON.stringify(title)},
  subtitle: "3 Passages · 40 Questions · 60 Minutes · Chữa bài trực tiếp cùng Cô Anh Thư",
  durationMinutes: 60,
  sourceNote: "Đề luyện tập UpWind · Biên soạn dẫn chứng & giải thích bẫy bởi Cô Anh Thư.",
  passages: [PASSAGE_1, PASSAGE_2, PASSAGE_3],
  groups: [...PASSAGE_1_GROUPS, ...PASSAGE_2_GROUPS, ...PASSAGE_3_GROUPS],
};

export const AUDIO_MAP: Record<string, string> = audioMapJson as Record<string, string>;
`,
    "utf8",
  );

  for (const num of [1, 2, 3]) {
    fs.writeFileSync(
      path.join(dir, `passage${num}.ts`),
      `import type { Passage, QuestionGroup } from "../../types";

export const PASSAGE_${num}: Passage = {
  id: "passage-${num}",
  number: ${num},
  title: "Passage ${num} Title",
  subtitle: "Subtitle",
  topic: "Topic",
  paragraphs: [],
};

export const PASSAGE_${num}_GROUPS: QuestionGroup[] = [];
`,
      "utf8",
    );
  }

  const regPath = path.join(ROOT, "src/reading-test/tests/registry.ts");
  const added = registerInRegistry(regPath, s);
  console.log(`Scaffolded Reading "${s}" at ${path.relative(ROOT, dir)} (registry updated: ${added}).`);
}

function scaffoldListening(s, title) {
  const dir = listeningDataDir(s);
  if (fs.existsSync(dir)) {
    console.error(`Directory already exists: ${dir}`);
    process.exit(1);
  }
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "audio.json"), "{}\n", "utf8");
  fs.writeFileSync(path.join(dir, "timestamps.json"), "{}\n", "utf8");
  fs.writeFileSync(
    path.join(dir, "index.ts"),
    `import type { ListeningTest, TimestampsMap } from "../../types";
import audioMapJson from "./audio.json";
import timestampsJson from "./timestamps.json";
import { PART_1, PART_1_GROUPS } from "./part1";
import { PART_2, PART_2_GROUPS } from "./part2";
import { PART_3, PART_3_GROUPS } from "./part3";
import { PART_4, PART_4_GROUPS } from "./part4";

export const LISTENING_TEST: ListeningTest = {
  id: "ielts-listening-${s}",
  slug: "listening-test",
  title: ${JSON.stringify(title)},
  subtitle: "4 Parts · 40 Questions · Đa giọng Anh–Úc–Mỹ · Nghe lại dẫn chứng & so Transcript trực tiếp",
  durationMinutes: 30,
  soundCheckAudioUrl: "/listening-test/exam/sound-check.mp3",
  sourceNote: "Đề luyện 4 Parts (40 câu) UpWind · Audio đa giọng Anh–Úc–Mỹ & phần chữa bài trực tiếp của Cô Anh Thư.",
  parts: [PART_1, PART_2, PART_3, PART_4],
  groups: [...PART_1_GROUPS, ...PART_2_GROUPS, ...PART_3_GROUPS, ...PART_4_GROUPS],
};

export const AUDIO_MAP: Record<string, string> = audioMapJson as Record<string, string>;
export const TIMESTAMPS: TimestampsMap = timestampsJson as TimestampsMap;
`,
    "utf8",
  );

  for (const num of [1, 2, 3, 4]) {
    fs.writeFileSync(
      path.join(dir, `part${num}.ts`),
      `import type { ListeningGroup, ListeningPart } from "../../types";

export const PART_${num}: ListeningPart = {
  id: "part-${num}",
  number: ${num},
  title: "Part ${num}",
  context: "Context",
  audioUrl: "/listening-test/exam/${s}/part${num}.mp3",
  speakers: [],
  turns: [],
};

export const PART_${num}_GROUPS: ListeningGroup[] = [];
`,
      "utf8",
    );
  }

  const regPath = path.join(ROOT, "src/listening-test/tests/registry.ts");
  const added = registerInRegistry(regPath, s);
  console.log(`Scaffolded Listening "${s}" at ${path.relative(ROOT, dir)} (registry updated: ${added}).`);
}

if (validateMode) {
  if (skill === "reading") await validateReading(slug);
  else await validateListening(slug);
} else {
  if (slug === "test-1") {
    console.error('Cannot scaffold "test-1" (already lives in data/). Use e.g. --slug test-2.');
    process.exit(1);
  }
  const defaultTitle =
    titleArg ||
    (skill === "reading"
      ? `IELTS Academic Reading · Full Mock Test #${slug.replace(/^test-/, "")}`
      : `IELTS Listening · Full Mock Test #${slug.replace(/^test-/, "")}`);
  if (skill === "reading") scaffoldReading(slug, defaultTitle);
  else scaffoldListening(slug, defaultTitle);
}
