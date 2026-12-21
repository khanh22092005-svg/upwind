#!/usr/bin/env node
// Generates real multi-accent English IELTS Listening exam audio:
//   - public/listening-test/exam/sound-check.mp3
//   - public/listening-test/exam/part1.mp3 .. part4.mp3
// And writes exact { start, end } timestamps for every turn AND all 40 question replay clips
// into src/listening-test/data/timestamps.json.

import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const testSlug = opt("--test") ?? "test-1";
const ROOT = path.resolve(import.meta.dirname, "../..");
const DATA_DIR =
  testSlug === "test-1"
    ? path.join(ROOT, "src/listening-test/data")
    : path.join(ROOT, "src/listening-test/tests", testSlug);
const OUT_DIR =
  testSlug === "test-1"
    ? path.join(ROOT, "public/listening-test/exam")
    : path.join(ROOT, "public/listening-test/exam", testSlug);
const TS_PATH = path.join(DATA_DIR, "timestamps.json");
const CACHE = path.join(import.meta.dirname, ".cache");
const EDGE_BATCH = path.join(import.meta.dirname, "edge_tts_batch.py");
const TURN_GAP_SEC = 0.55;
const TARGET_LUFS = -17;
const TRIM =
  "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";

const EDGE_PY =
  process.env.EDGE_PYTHON ||
  "/Users/nk/.gemini/antigravity/brain/74f594f4-9288-4a4d-806e-2880ea8bdc87/scratch/tts-venv/bin/python3";

const sha = (s) => crypto.createHash("sha1").update(s).digest("hex");

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"] });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr.toString()}`);
  return r;
}

function getDuration(file) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", file, "-f", "null", "-"], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  const m = [...r.stderr.toString().matchAll(/Duration:\s*(\d+):(\d+):([\d.]+)/g)].pop();
  if (!m) return 2.0;
  return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
}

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

function turnText(turn) {
  return turn.segments
    .map((s) => (typeof s === "string" ? s : s.text))
    .join("")
    .replace(/\s*—\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

async function loadParts() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "lt-parts-"));
  for (const f of ["part1.ts", "part2.ts", "part3.ts", "part4.ts"]) {
    fs.writeFileSync(path.join(tmp, f), fs.readFileSync(path.join(DATA_DIR, f), "utf8"));
  }
  const p1 = await import(pathToFileURL(path.join(tmp, "part1.ts")).href);
  const p2 = await import(pathToFileURL(path.join(tmp, "part2.ts")).href);
  const p3 = await import(pathToFileURL(path.join(tmp, "part3.ts")).href);
  const p4 = await import(pathToFileURL(path.join(tmp, "part4.ts")).href);
  return {
    parts: [p1.PART_1, p2.PART_2, p3.PART_3, p4.PART_4],
    questions: [
      ...p1.PART_1_GROUPS,
      ...p2.PART_2_GROUPS,
      ...p3.PART_3_GROUPS,
      ...p4.PART_4_GROUPS,
    ].flatMap((g) => g.questions),
  };
}

fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const { parts, questions } = await loadParts();

const jobs = [];
const soundCheckText =
  "Welcome to the UpWind IELTS Listening mock test. If you can hear this sentence clearly at a comfortable volume, please press start to begin Part 1.";
const soundCheckRaw = path.join(CACHE, sha(`sc|${soundCheckText}`) + ".mp3");
jobs.push({
  text: soundCheckText,
  voice: "en-GB-LibbyNeural",
  fallback: "Moira",
  out: soundCheckRaw,
});

const turnFiles = {};
for (const part of parts) {
  const spMap = Object.fromEntries(part.speakers.map((s) => [s.id, s]));
  for (const turn of part.turns) {
    const sp = spMap[turn.speakerId];
    const txt = turnText(turn);
    const out = path.join(CACHE, sha(`${sp.voice}|${txt}`) + ".mp3");
    turnFiles[turn.id] = out;
    jobs.push({ text: txt, voice: sp.voice, fallback: sp.fallbackSayVoice, out });
  }
}

console.log(`Generating ${jobs.length} English audio clips via edge-tts...`);
const specPath = path.join(CACHE, "edge_jobs.json");
fs.writeFileSync(specPath, JSON.stringify({ jobs }));
const pyRes = spawnSync(EDGE_PY, [EDGE_BATCH, specPath], { stdio: "inherit" });
if (pyRes.status !== 0) process.exit(pyRes.status ?? 1);

// Copy normalized sound check MP3
{
  const g = Math.max(-10, Math.min(16, TARGET_LUFS - lufs(soundCheckRaw))).toFixed(1);
  run("ffmpeg", [
    "-y",
    "-v",
    "error",
    "-i",
    soundCheckRaw,
    "-af",
    `aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,${TRIM},volume=${g}dB,apad=pad_dur=0.25`,
    "-ac",
    "1",
    "-ar",
    "44100",
    "-c:a",
    "libmp3lame",
    "-b:a",
    "64k",
    path.join(OUT_DIR, "sound-check.mp3"),
  ]);
  console.log("  wrote sound-check.mp3");
}

// Measure exact trimmed durations, stitch each Part MP3, and record exact turn & question timestamps!
const timestamps = {};
for (const part of parts) {
  const trimmedFiles = [];
  const durs = [];
  let cursor = 0;

  for (let i = 0; i < part.turns.length; i++) {
    const turn = part.turns[i];
    const rawFile = turnFiles[turn.id];
    const normWav = path.join(CACHE, `norm-${turn.id}.wav`);
    const g = Math.max(-10, Math.min(16, TARGET_LUFS - lufs(rawFile))).toFixed(1);
    run("ffmpeg", [
      "-y",
      "-v",
      "error",
      "-i",
      rawFile,
      "-af",
      `aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,${TRIM},volume=${g}dB`,
      normWav,
    ]);
    const dur = getDuration(normWav);
    const start = Number(cursor.toFixed(2));
    const end = Number((cursor + dur).toFixed(2));
    timestamps[turn.id] = { start, end };
    trimmedFiles.push(normWav);
    durs.push(dur);
    cursor += dur + (i < part.turns.length - 1 ? TURN_GAP_SEC : 0.35);
  }

  const inputs = trimmedFiles.flatMap((f) => ["-i", f]);
  const filt =
    trimmedFiles
      .map((_, i) => {
        const pad = i < trimmedFiles.length - 1 ? TURN_GAP_SEC : 0.35;
        return `[${i}:a]apad=pad_dur=${pad}[a${i}]`;
      })
      .join(";") +
    `;${trimmedFiles.map((_, i) => `[a${i}]`).join("")}concat=n=${trimmedFiles.length}:v=0:a=1,alimiter=limit=0.9:level=false[out]`;
  const partMp3 = path.join(OUT_DIR, `part${part.number}.mp3`);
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
    partMp3,
  ]);
  console.log(`  wrote part${part.number}.mp3 (${cursor.toFixed(1)}s, ${part.turns.length} turns)`);
}

// Record exact question replay clip windows (q1..q40)
for (const q of questions) {
  const s = timestamps[q.clipStartTurnId];
  const e = timestamps[q.clipEndTurnId];
  if (!s || !e) {
    throw new Error(`Missing timestamp for Q${q.number}: ${q.clipStartTurnId}..${q.clipEndTurnId}`);
  }
  timestamps[`q${q.number}`] = {
    start: Math.max(0, Number((s.start - 0.15).toFixed(2))),
    end: Number((e.end + 0.25).toFixed(2)),
  };
}

fs.writeFileSync(TS_PATH, JSON.stringify(timestamps, null, 2) + "\n");
console.log(`Wrote ${Object.keys(timestamps).length} timestamps to ${TS_PATH}`);
