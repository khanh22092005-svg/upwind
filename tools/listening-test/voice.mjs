#!/usr/bin/env node
// VieNeu-TTS v3 Turbo v2-bilingual voice generator for /listening-test/
// Voices: Cô Anh Thư = "Trúc Ly", Minh = "Hải Đăng", Lan = "Đoan Trang"
//
//   node tools/listening-test/voice.mjs --audit --demo
//   node tools/listening-test/voice.mjs --teacher-voice "Trúc Ly" --demo
//   node tools/listening-test/voice.mjs --teacher-voice "Trúc Ly" --all

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "../..");
const DATA_DIR = path.join(ROOT, "src/listening-test/data");
const OUT = path.join(ROOT, "public/listening-test/audio");
const MAP = path.join(ROOT, "src/listening-test/audio.json");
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

const DEMO_WRONG = {
  2: "DEFAULT",
  4: "DEFAULT",
  6: "DEFAULT",
  8: "DEFAULT",
  11: "A",
  14: "A",
  15: "B",
  18: "A",
  22: "A",
  23: "A",
  29: "B",
  32: "DEFAULT",
  36: "TYPO",
  40: "BLANK",
};

const VI_DIACRITIC_RE = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;

const EN_TERMS = [
  "IELTS Listening", "IELTS", "Part 1", "Part 2", "Part 3", "Part 4",
  "Harbourview", "Marston", "Beacon Road", "kayaking", "beginner", "Thursday", "Tuesday",
  "cafe", "towel", "cycling", "intermediate", "advanced", "evening", "morning",
  "Palm House", "Rose Pergola", "Education Centre", "Children's Trail", "Seed Shop",
  "sturdy", "midday", "perk", "benefit", "relocated", "seating", "bench area",
  "moved forward", "push back", "postpone", "literature review", "appendix", "delete",
  "remove", "feature", "presentation", "uncluttered", "rather than", "limitation",
  "fieldwork snag", "snag", "skim", "caught us off guard", "temperature", "seventy",
  "seventeen", "lighting", "lightning", "basil", "transport", "pesticides", "sensors",
  "electricity", "ventilation", "mould outbreaks", "backup", "reliable", "dependable",
  "sharply reduces", "drastically cutting", "fewer", "track", "Transcript", "audio",
  "Matching", "ONE WORD", "definitely", "Actually", "actually", "instead", "but", "however",
  "sorry, no", "wait — no", "used to be", "originally wanted", "aren't included",
  "lend you", "wasn't", "Agreed", "Definitely", "Dr. Evans", "Maya", "Oliver", "Claire", "Daniel",
];
const EN_RE = new RegExp(
  `(?<![\\p{L}{])(${[...new Set(EN_TERMS)]
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})(?![\\p{L}}])`,
  "gu",
);

function cleanForSpeech(s) {
  return s
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    .replace(/“([^”]+)”/g, (full, inner) => (VI_DIACRITIC_RE.test(inner) ? inner : full))
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, "$1 đến $2")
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
  for (const m of sent.matchAll(/\{\{.+?\}\}|[^{}\s]+/g)) tokens.push(m[0]);
  const units = [];
  for (const tok of tokens) {
    if (!/[\p{L}\p{N}]/u.test(tok) && units.length) units[units.length - 1] += tok;
    else units.push(tok);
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
  const marked = markEnglish(say).replace(/\}\}\s+\{\{/g, " ").trim();
  const parts = [];
  for (const m of marked.matchAll(/\{\{.+?\}\}|[^{}\s]+/g)) {
    const tok = m[0];
    if (!/[\p{L}\p{N}]/u.test(tok) && parts.length) parts[parts.length - 1] += tok;
    else parts.push(tok);
  }
  const sentences = [];
  let cur = [];
  for (const p of parts) {
    cur.push(p);
    if (SENT_END.test(p.replace(/\{\{|\}\}/g, ""))) {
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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lt-voice-"));
  for (const f of ["part1.ts", "part2.ts", "part3.ts", "part4.ts"]) {
    fs.writeFileSync(path.join(tmp, f), fs.readFileSync(path.join(DATA_DIR, f), "utf8"));
  }
  const p1 = await import(pathToFileURL(path.join(tmp, "part1.ts")).href);
  const p2 = await import(pathToFileURL(path.join(tmp, "part2.ts")).href);
  const p3 = await import(pathToFileURL(path.join(tmp, "part3.ts")).href);
  const p4 = await import(pathToFileURL(path.join(tmp, "part4.ts")).href);
  return [
    ...p1.PART_1_GROUPS,
    ...p2.PART_2_GROUPS,
    ...p3.PART_3_GROUPS,
    ...p4.PART_4_GROUPS,
  ].flatMap((g) => g.questions);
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

const questions = await loadQuestions();
const lines = [];
for (const q of questions) {
  const demoKey = DEMO_WRONG[q.number];
  if (demoOnly && !demoKey) continue;

  if (demoOnly) {
    const bKey = q.wrongByChoice[demoKey] ? demoKey : "DEFAULT";
    const safeKey = bKey.replace(/[^A-Za-z0-9_-]/g, "_");
    lines.push({
      key: `l${q.number}-wrong-${safeKey}`,
      who: "teacher",
      say: q.wrongByChoice[bKey].teacherLine,
    });
  } else {
    for (const [bKey, branch] of Object.entries(q.wrongByChoice)) {
      const safeKey = bKey.replace(/[^A-Za-z0-9_-]/g, "_");
      lines.push({
        key: `l${q.number}-wrong-${safeKey}`,
        who: "teacher",
        say: branch.teacherLine,
      });
    }
  }
  lines.push({
    key: `l${q.number}-correct`,
    who: "teacher",
    say: `Chính xác! Bạn nghe chuẩn câu ${q.number}. ${q.coreExplanation.locateLine}`,
  });
  lines.push({ key: `l${q.number}-answer`, who: "teacher", say: q.coreExplanation.answerLine });
  if (q.coreExplanation.peerWho && q.coreExplanation.peerLine) {
    lines.push({
      key: `l${q.number}-peer`,
      who: q.coreExplanation.peerWho,
      say: q.coreExplanation.peerLine,
    });
  }
  for (const qa of q.studentQA) {
    lines.push({ key: qa.id, who: "teacher", say: qa.a });
  }
}

if (audit) {
  let bad = 0;
  for (const l of lines) {
    const marked = markEnglish(l.say);
    for (const m of marked.matchAll(/\{\{([^}]+)\}\}/g)) {
      if (VI_DIACRITIC_RE.test(m[1])) {
        console.log(`[VI_IN_EN] ${l.key} -> {{${m[1]}}}`);
        bad++;
      }
    }
    const outside = marked.replace(/\{\{.+?\}\}/g, "");
    if (/[*\/→↔=+&]/.test(outside)) {
      console.log(`[RAW_SYM] ${l.key} -> ${outside}`);
      bad++;
    }
  }
  console.log(`Audited ${lines.length} Listening voice lines: ${bad} issues.`);
  process.exit(bad > 0 ? 1 : 0);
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
  map[l.key] = `/listening-test/audio/${l.key}.mp3?v=${sha(fs.readFileSync(mp3)).slice(0, 8)}`;
  console.log(`  ${l.key} (${l.who})`);
}

fs.writeFileSync(MAP, JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + "\n");
console.log(`Wrote ${lines.length} MP3s to public/listening-test/audio and updated src/listening-test/audio.json`);
