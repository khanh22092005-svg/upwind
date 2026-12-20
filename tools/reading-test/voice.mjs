#!/usr/bin/env node
// VieNeu-TTS v3 Turbo bilingual audio pipeline for /reading-test/
// Mirrors tools/writing-demo/voice.mjs (v2-bilingual):
//   - Voices: Cô Anh Thư = "Trúc Ly" (override with --teacher-voice), Minh = "Hải Đăng", Lan = "Đoan Trang"
//   - Splits ONLY at sentence boundaries (`.`, `!`, `?`, `…`), splitting sentences > 210 chars once near midpoint
//   - Uses tools/writing-demo/vieneu_batch.py (patched sea_g2p `<en>...</en>` + punc_norm + steady sampling)
//   - Normalizes loudness to -17 LUFS, trims silence, encodes mono 44.1kHz 64kbps MP3 into public/reading-test/audio/
//
// Usage:
//   node tools/reading-test/voice.mjs --audit --demo
//   node tools/reading-test/voice.mjs --teacher-voice "Trúc Ly" --demo
//   node tools/reading-test/voice.mjs --teacher-voice "Trúc Ly" --all
//   node tools/reading-test/voice.mjs --teacher-voice "Trúc Ly" --only q2-wrong-vi,q2-locate,q2-answer

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "../..");
const DATA_DIR = path.join(ROOT, "src/reading-test/data");
const OUT = path.join(ROOT, "public/reading-test/audio");
const MAP = path.join(ROOT, "src/reading-test/audio.json");
const CACHE = path.join(import.meta.dirname, ".cache");
const VIENEU_BATCH = path.join(ROOT, "tools/writing-demo/vieneu_batch.py");

const VOICES = { minh: "Hải Đăng", lan: "Đoan Trang" };
const PAUSE = { ",": 0.18, ";": 0.24, ":": 0.24, ".": 0.38, "!": 0.38, "?": 0.42, "…": 0.32 };
const SENT_END = /[.!?…]+$/;
const MID_BREAK = /[,;:]+$/;
const MAX_SENT_CHARS = 210;
const CACHE_VER = "v2-bilingual";
const TARGET_LUFS = -17;
const TRIM =
  "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";

const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const audit = args.includes("--audit");
const demoOnly = args.includes("--demo");
const fresh = args.includes("--fresh");
const teacherVoice = opt("--teacher-voice") ?? "Trúc Ly";
const only = opt("--only")?.split(",");

// Exact 14 wrong answers from generateDemoAnswers() in src/reading-test/utils/grading.ts
const DEMO_WRONG = {
  2: "vi",
  4: "ii",
  7: "TRUE",
  8: "TRUE",
  10: "DEFAULT", // luciferase swapped
  13: "BLANK",
  14: "A",
  16: "C",
  24: "OVER_LIMIT", // microscopic particles of pollution (> 3 words)
  28: "YES",
  31: "NO",
  32: "C",
  38: "TYPO", // grammer
  40: "TYPO", // enviroment
};

const VI_DIACRITIC_RE = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;

// Safety-net list of English terms for IELTS Reading narrations
const EN_TERMS = [
  "Matching Headings", "Matching Information", "Matching Features", "Matching Info",
  "Summary Completion", "Note Completion", "Short Answer", "Multiple Choice",
  "Universal Grammar", "Reading Passage", "IELTS Reading", "NOT GIVEN", "Not Given",
  "IELTS", "UpWind", "Paragraph", "Passage", "TRUE", "FALSE", "YES", "NO", "BLANK",
  "Skinner", "Chomsky", "Tomasello", "bioluminescence", "luciferin", "luciferase",
  "anglerfish", "transpiration", "counter-illumination", "paraphrase", "scan", "keyword",
  "template", "reinforcement", "slate", "environment", "digital record", "water vapour",
  "particles of pollution", "microscopic particles", "heat", "blue", "salt", "grammer",
  "grammar", "interaction", "attention", "reward", "imitation", "defence", "bait",
  "sweating", "greenery", "hospital", "traffic", "drain", "drains", "houses", "prices",
  "cold light", "ordinary light bulb", "fireflies", "squid", "predator", "mate", "meal",
  "not merely academic", "blank slate",
  "shared attention", "social interaction", "goed", "went", "molecule", "enzyme",
  "definition", "comparison", "mental health", "public health", "appearance",
  "economic value", "decoration", "wrong species", "human body", "winter ice",
  "harmful gases", "absorb", "trap", "seawater", "water", "colour", "sequence",
  "genes", "transferred into", "put into", "research purposes", "brighter than",
  "glowing lure", "rare", "common", "the rule", "high cost", "wastes energy",
  "wastes most of its energy", "find a suitable mate", "use light to hunt",
  "save a life", "chemical reaction", "in the ocean", "on land", "deep ocean",
  "iron",
];
const EN_RE = new RegExp(
  `(?<![\\p{L}{])(${[...new Set(EN_TERMS)]
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})(?![\\p{L}}])`,
  "gu",
);

/** Clean display markdown/symbols and normalize error-code labels so VieNeu reads them smoothly. */
function cleanForSpeech(s) {
  return s
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    // Replace curly-quoted Vietnamese phrases with plain Vietnamese (never feed Vietnamese to English G2P!)
    .replace(/“([^”]+)”/g, (full, inner) => (VI_DIACRITIC_RE.test(inner) ? inner : full))
    // Single-quoted English words like 'goed' or 'went' -> curly quotes so markEnglish wraps them
    .replace(/(^|\s)'([A-Za-z][A-Za-z0-9 -]*)'/g, "$1“$2”")
    // Error codes & ranges spoken clearly in Vietnamese
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, "$1 đến $2")
    .replace(/\bT([0-7])\b/g, "T $1")
    .replace(/\bE([1-6])\b/g, "E $1")
    .replace(/\bQ(\d+)\b/g, "câu $1")
    // Strip hyphens inside spelled-out hints like r-e-i-n-f-o-r-c-e-m-e-n-t -> leave readable
    .replace(/\s*→\s*/g, ", dẫn tới ")
    .replace(/\s*↔\s*/g, " đối chiếu với ")
    .replace(/\s*=\s*/g, " nghĩa là ")
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s*\/\s*/g, " hoặc ")
    .replace(/\s*&\s*/g, " và ")
    .replace(/\s*\+\s*/g, " cộng ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Mark “English” (without diacritics) and safety-net terms as {{English}} without double-wrapping. */
function markEnglish(say) {
  const cleaned = cleanForSpeech(say);
  return cleaned
    .split(/(“[^”]+”)/g)
    .map((part) => {
      if (part.startsWith("“")) {
        const inner = part.slice(1, -1).trim();
        if (!inner) return "";
        if (VI_DIACRITIC_RE.test(inner)) return inner;
        return `{{${inner}}}`;
      }
      return part.replace(EN_RE, "{{$1}}");
    })
    .join("");
}

function plainLen(text) {
  return text.replace(/\{\{|\}\}/g, "").length;
}

function splitLongSentence(sent) {
  if (plainLen(sent) <= MAX_SENT_CHARS) return [{ text: sent, pause: null }];
  const tokens = [];
  for (const m of sent.matchAll(/\{\{.+?\}\}|[^{}\s]+/g)) {
    tokens.push(m[0]);
  }
  const units = [];
  for (const tok of tokens) {
    if (!/[\p{L}\p{N}]/u.test(tok) && units.length) {
      units[units.length - 1] += tok;
    } else {
      units.push(tok);
    }
  }
  const mid = plainLen(sent) / 2;
  let acc = 0;
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < units.length - 1; i++) {
    acc += plainLen(units[i]) + (i > 0 ? 1 : 0);
    if (MID_BREAK.test(units[i])) {
      const dist = Math.abs(acc - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
  }
  if (bestIdx === -1) return [{ text: sent, pause: null }];
  const left = units.slice(0, bestIdx + 1).join(" ");
  const right = units.slice(bestIdx + 1).join(" ");
  const mark = units[bestIdx].match(MID_BREAK)?.[0].at(-1) ?? ",";
  const midPause = PAUSE[mark] ?? 0.18;
  return [
    ...splitLongSentence(left).map((c, idx, arr) =>
      idx === arr.length - 1 ? { text: c.text, pause: midPause } : c,
    ),
    ...splitLongSentence(right),
  ];
}

function clauses(say) {
  const marked = markEnglish(say)
    .replace(/\}\}\s+\{\{/g, " ")
    .trim();

  const parts = [];
  for (const m of marked.matchAll(/\{\{.+?\}\}|[^{}\s]+/g)) {
    const tok = m[0];
    if (!/[\p{L}\p{N}]/u.test(tok) && parts.length) {
      parts[parts.length - 1] += tok;
    } else {
      parts.push(tok);
    }
  }

  const sentences = [];
  let cur = [];
  for (const p of parts) {
    cur.push(p);
    const cleaned = p.replace(/\{\{|\}\}/g, "");
    if (SENT_END.test(cleaned)) {
      sentences.push(cur.join(" "));
      cur = [];
    }
  }
  if (cur.length) sentences.push(cur.join(" "));

  const chunks = [];
  for (let i = 0; i < sentences.length; i++) {
    const s = sentences[i];
    const mark = s.replace(/\{\{|\}\}/g, "").match(SENT_END)?.[0].at(-1) ?? ".";
    const endPause = i < sentences.length - 1 ? PAUSE[mark] ?? 0.38 : 0;
    const sub = splitLongSentence(s);
    for (let j = 0; j < sub.length; j++) {
      chunks.push({
        text: sub[j].text,
        pause: j < sub.length - 1 ? sub[j].pause ?? 0.18 : endPause,
      });
    }
  }
  return chunks;
}

async function loadQuestions() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rt-data-"));
  for (const f of ["passage1.ts", "passage2.ts", "passage3.ts"]) {
    const raw = fs.readFileSync(path.join(DATA_DIR, f), "utf8");
    fs.writeFileSync(path.join(tmp, f), raw);
  }
  const p1 = await import(pathToFileURL(path.join(tmp, "passage1.ts")).href);
  const p2 = await import(pathToFileURL(path.join(tmp, "passage2.ts")).href);
  const p3 = await import(pathToFileURL(path.join(tmp, "passage3.ts")).href);
  return [...p1.PASSAGE_1_GROUPS, ...p2.PASSAGE_2_GROUPS, ...p3.PASSAGE_3_GROUPS].flatMap(
    (g) => g.questions,
  );
}

const sha = (s) => crypto.createHash("sha1").update(s).digest("hex");
const run = (cmd, a) => {
  const r = spawnSync(cmd, a, { stdio: ["ignore", "pipe", "pipe"] });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr}`);
  return r;
};
function lufs(file) {
  const r = spawnSync("ffmpeg", [
    "-hide_banner",
    "-nostats",
    "-i",
    file,
    "-af",
    `${TRIM},ebur128=framelog=quiet`,
    "-f",
    "null",
    "-",
  ]);
  const m = [...r.stderr.toString().matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  const v = m ? Number(m[1]) : -20;
  return v > -50 ? v : -20;
}

function buildLines(questions) {
  const out = [];
  for (const q of questions) {
    const demoKey = DEMO_WRONG[q.number];
    if (demoOnly && !demoKey) continue;

    if (demoOnly) {
      const bKey = q.wrongByChoice[demoKey] ? demoKey : "DEFAULT";
      const safeKey = bKey.replace(/[^A-Za-z0-9_-]/g, "_");
      out.push({
        key: `q${q.number}-wrong-${safeKey}`,
        who: "teacher",
        say: q.wrongByChoice[bKey].teacherLine,
      });
    } else {
      for (const [bKey, branch] of Object.entries(q.wrongByChoice)) {
        const safeKey = bKey.replace(/[^A-Za-z0-9_-]/g, "_");
        out.push({
          key: `q${q.number}-wrong-${safeKey}`,
          who: "teacher",
          say: branch.teacherLine,
        });
      }
    }

    out.push({
      key: `q${q.number}-correct`,
      who: "teacher",
      say: `Chính xác! Câu ${q.number} rất chắc tay. ${q.coreExplanation.locateLine}`,
    });
    out.push({ key: `q${q.number}-locate`, who: "teacher", say: q.coreExplanation.locateLine });
    out.push({ key: `q${q.number}-answer`, who: "teacher", say: q.coreExplanation.answerLine });
    if (q.coreExplanation.peerWho && q.coreExplanation.peerLine) {
      out.push({
        key: `q${q.number}-peer`,
        who: q.coreExplanation.peerWho,
        say: q.coreExplanation.peerLine,
      });
    }
    for (const qa of q.studentQA) {
      out.push({ key: qa.id, who: "teacher", say: qa.a });
    }
  }
  return out;
}

const questions = await loadQuestions();
let lines = buildLines(questions);
if (only) lines = lines.filter((l) => only.includes(l.key));

if (audit) {
  let badQuotes = 0;
  let badSyms = 0;
  for (const l of lines) {
    const marked = markEnglish(l.say);
    for (const m of marked.matchAll(/\{\{([^}]+)\}\}/g)) {
      if (VI_DIACRITIC_RE.test(m[1])) {
        console.log(`[VI_IN_EN] ${l.key} -> {{${m[1]}}}`);
        badQuotes++;
      }
    }
    const outside = marked.replace(/\{\{.+?\}\}/g, "");
    if (/[*\/→↔=+&]/.test(outside)) {
      console.log(`[RAW_SYM] ${l.key} -> ${outside}`);
      badSyms++;
    }
  }
  console.log(`Audited ${lines.length} lines: ${badQuotes} VI_IN_EN, ${badSyms} RAW_SYM.`);
  console.log("Sample marked clauses:");
  for (const l of lines.slice(0, 4)) {
    console.log(`  [${l.key} | ${l.who}]`, clauses(l.say).map((c) => c.text).join(" || "));
  }
  process.exit(badQuotes + badSyms > 0 ? 1 : 0);
}

fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

for (const l of lines) {
  const voice = l.who === "teacher" ? teacherVoice : VOICES[l.who];
  l.parts = clauses(l.say).map((c) => {
    const file = path.join(CACHE, sha(`${CACHE_VER}|${voice}|${c.text}`) + ".wav");
    return { ...c, voice, file };
  });
}

const jobs = lines
  .flatMap((l) => l.parts)
  .filter((p, i, all) => (fresh || !fs.existsSync(p.file)) && all.findIndex((q) => q.file === p.file) === i);

console.log(`${lines.length} lines (${teacherVoice} / ${VOICES.minh} / ${VOICES.lan}), ${jobs.length} new clips to render`);
if (jobs.length) {
  const spec = path.join(CACHE, "jobs.json");
  fs.writeFileSync(
    spec,
    JSON.stringify({ jobs: jobs.map(({ text, voice, file }) => ({ text, voice, out: file })) }),
  );
  const r = spawnSync("python3", [VIENEU_BATCH, spec], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const map = fs.existsSync(MAP) ? JSON.parse(fs.readFileSync(MAP, "utf8")) : {};
for (const l of lines) {
  const inputs = l.parts.flatMap((p) => ["-i", p.file]);
  const filt =
    l.parts
      .map((p, i) => {
        const gain = Math.max(-12, Math.min(18, TARGET_LUFS - lufs(p.file))).toFixed(1);
        return `[${i}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,${TRIM},volume=${gain}dB,apad=pad_dur=${p.pause}[a${i}]`;
      })
      .join(";") +
    `;${l.parts.map((_, i) => `[a${i}]`).join("")}concat=n=${l.parts.length}:v=0:a=1,alimiter=limit=0.9:level=false[out]`;
  const mp3 = path.join(OUT, `${l.key}.mp3`);
  run("ffmpeg", [
    "-y",
    "-v",
    "error",
    ...inputs,
    "-filter_complex",
    filt,
    "-map",
    "[out]",
    "-ac",
    "1",
    "-ar",
    "44100",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "64k",
    mp3,
  ]);
  map[l.key] = `/reading-test/audio/${l.key}.mp3?v=${sha(fs.readFileSync(mp3)).slice(0, 8)}`;
  console.log(`  ${l.key} (${l.who})`);
}

fs.writeFileSync(MAP, JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + "\n");
console.log(`Wrote ${lines.length} MP3s to public/reading-test/audio and updated src/reading-test/audio.json`);
