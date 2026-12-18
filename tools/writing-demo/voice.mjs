#!/usr/bin/env node
// Voices the demo Writing class (src/writing-demo/lesson.ts): one MP3 per line, in public/writing-demo/audio/,
// listed in src/writing-demo/audio.json (the player plays a line's MP3 when it exists, else shows it on a timer).
//
//   node tools/writing-demo/voice.mjs --ref anh-thu.wav            # every line
//   node tools/writing-demo/voice.mjs --ref anh-thu.wav --test      # first teacher line + one per classmate, to listen to
//   node tools/writing-demo/voice.mjs --ref anh-thu.wav --only s2-3,s4-1
//   node tools/writing-demo/voice.mjs --teacher-voice "Ngọc Huyền"   # stand-in preset for the teacher
//
// Voices: the teacher (Anh Thư) is cloned from --ref, a recording she made and agreed to have cloned. Classmates use
// VieNeu presets: Minh = "Hải Đăng", Lan = "Trúc Ly". Lines are voiced one clause at a time with the house pauses
// (tools/social-content/README.md), loudness-matched, and cached in tools/writing-demo/.cache by text and voice,
// so re-running only renders lines that changed. Keep the reference recording out of git.
import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dirname, "../..");
const CACHE = path.join(import.meta.dirname, ".cache");
const OUT = path.join(ROOT, "public/writing-demo/audio");
const MAP = path.join(ROOT, "src/writing-demo/audio.json");
const VOICES = { minh: "Hải Đăng", lan: "Trúc Ly" };
const PAUSE = { ",": 0.4, ";": 0.55, ":": 0.55, ".": 0.7, "!": 0.7, "?": 0.75, "…": 0.6 };
const PUNCT_END = /[.,;:!?…]+$/;
const TARGET_LUFS = -17;
const TRIM = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse";

const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : undefined);
const ref = opt("--ref") && path.resolve(opt("--ref"));
// Stand-in until the teacher's recording arrives: a preset voice for her lines (--teacher-voice "Ngọc Huyền").
const teacherVoice = opt("--teacher-voice");
const only = opt("--only")?.split(",");
const test = args.includes("--test");
// --fresh: voice the selected lines again even if cached (the model sometimes repeats a phrase; a new take fixes it).
const fresh = args.includes("--fresh");
if (!teacherVoice && (!ref || !fs.existsSync(ref))) {
  console.error('Give the teacher\'s reference recording (--ref path/to/anh-thu.wav) or a stand-in preset (--teacher-voice "Ngọc Huyền")');
  process.exit(1);
}

/* Load the lesson (TypeScript) with Node's type stripping: copy it out with explicit .ts imports. */
async function loadLesson() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "wd-lesson-"));
  for (const f of ["lesson.ts", "slides.ts"]) {
    const src = fs.readFileSync(path.join(ROOT, "src/writing-demo", f), "utf8").replace(/from "\.\/slides"/g, 'from "./slides.ts"');
    fs.writeFileSync(path.join(tmp, f), src);
  }
  return import(pathToFileURL(path.join(tmp, "lesson.ts")).href);
}

// English terms the script leaves unquoted (so captions stay plain) but the voice must read as English.
const EN_TERMS = [
  "Writing Task 2", "Task Response", "Coherence and Cohesion", "IELTS", "UpWind", "PESTLE", "MECE", "Stakeholder", "stakeholder",
  "Aspect", "framework", "Band", "band",
];
const EN_RE = new RegExp(`(?<![\\p{L}{])(${EN_TERMS.sort((a, b) => b.length - a.length).join("|")})(?![\\p{L}}])`, "gu");

/** “English” and known terms -> {{English}}, then split into clauses with the pause that follows each. */
function clauses(say) {
  const marked = say
    .split(/(“[^”]+”)/g)
    .map((part) => (part.startsWith("“") ? `{{${part.slice(1, -1)}}}` : part.replace(EN_RE, "{{$1}}")))
    .join("");
  const words = [];
  for (const m of marked.matchAll(/\{\{(.+?)\}\}|([^{]+)/g)) {
    const en = m[1] != null;
    for (const w of (m[1] ?? m[2]).split(/\s+/).filter(Boolean)) {
      if (!/[\p{L}\p{N}]/u.test(w) && words.length) words.at(-1).w += w;
      else words.push({ w, en });
    }
  }
  const out = [];
  let cur = [];
  for (const x of words) {
    cur.push(x);
    if (PUNCT_END.test(x.w)) (out.push(cur), (cur = []));
  }
  if (cur.length) out.push(cur);
  // Very short pieces ("Không cần," / "nhưng chậm hơn,") make the model repeat words: read a piece of under
  // 5 words together with the next one when only a comma or colon separates them (the voice still pauses there).
  for (let i = out.length - 2; i >= 0; i--)
    if (out[i].length < 5 && /[,:]$/.test(out[i].at(-1).w)) out.splice(i, 2, [...out[i], ...out[i + 1]]);
  for (let i = out.length - 1; i > 0; i--)
    if (out[i].length < 4 && /[,:]$/.test(out[i - 1].at(-1).w)) out.splice(i - 1, 2, [...out[i - 1], ...out[i]]);
  return out.map((c, i) => {
    const text = c
      .map(({ w, en }) => {
        if (!en) return w;
        const tail = w.match(PUNCT_END)?.[0] ?? "";
        return `{{${w.slice(0, w.length - tail.length)}}}${tail}`;
      })
      .join(" ")
      .replace(/\}\} \{\{/g, " ");
    const mark = c.at(-1).w.match(PUNCT_END)?.[0].at(-1);
    return { text, pause: i < out.length - 1 ? PAUSE[mark] ?? 0.15 : 0 };
  });
}

const sha = (s) => crypto.createHash("sha1").update(s).digest("hex");
const run = (cmd, a) => {
  const r = spawnSync(cmd, a, { stdio: ["ignore", "pipe", "pipe"] });
  if (r.status !== 0) throw new Error(`${cmd} failed: ${r.stderr}`);
  return r;
};
function lufs(file) {
  const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `${TRIM},ebur128=framelog=quiet`, "-f", "null", "-"]);
  const m = [...r.stderr.toString().matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  const v = m ? Number(m[1]) : -20;
  return v > -50 ? v : -20;
}

const { SCENES } = await loadLesson();
const refId = ref ? "ref-" + sha(fs.readFileSync(ref)).slice(0, 12) : "";
let lines = SCENES.flatMap((s) => s.steps.map((st, i) => ({ key: `${s.id}-${i + 1}`, who: st.who ?? "teacher", say: st.say })));
if (only) lines = lines.filter((l) => only.includes(l.key));
if (test) lines = ["teacher", "minh", "lan"].map((w) => lines.find((l) => l.who === w)).filter(Boolean);

fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
for (const l of lines) {
  l.parts = clauses(l.say).map((c) => {
    const voice = l.who === "teacher" ? (ref ? { ref } : { voice: teacherVoice }) : { voice: VOICES[l.who] };
    const file = path.join(CACHE, sha((voice.ref ? refId : voice.voice) + "|" + c.text) + ".wav");
    return { ...c, ...voice, file };
  });
}
const jobs = lines.flatMap((l) => l.parts).filter((p, i, all) => (fresh || !fs.existsSync(p.file)) && all.findIndex((q) => q.file === p.file) === i);
console.log(`${lines.length} lines, ${jobs.length} new clips to voice`);
if (jobs.length) {
  const spec = path.join(CACHE, "jobs.json");
  fs.writeFileSync(spec, JSON.stringify({ jobs: jobs.map(({ text, voice, ref, file }) => ({ text, voice, ref, out: file })) }));
  const r = spawnSync("python3", [path.join(import.meta.dirname, "vieneu_batch.py"), spec], { stdio: "inherit" });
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
      .join(";") + `;${l.parts.map((_, i) => `[a${i}]`).join("")}concat=n=${l.parts.length}:v=0:a=1,alimiter=limit=0.9:level=false[out]`;
  const mp3 = path.join(OUT, `${l.key}.mp3`);
  run("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", filt, "-map", "[out]", "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k", mp3]);
  map[l.key] = `/writing-demo/audio/${l.key}.mp3?v=${sha(fs.readFileSync(mp3)).slice(0, 8)}`;
  console.log(`  ${l.key} (${l.who})`);
}
fs.writeFileSync(MAP, JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + "\n");
console.log(`Wrote ${lines.length} MP3s to public/writing-demo/audio and updated src/writing-demo/audio.json`);
