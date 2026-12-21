#!/usr/bin/env node
// Hybrid bilingual audio pipeline (v3-native-en) for /listening-test/:
//   - Vietnamese spans -> VieNeu-TTS v3 Turbo (Cô Anh Thư: Trúc Ly, Minh: Hải Đăng, Lan: Đoan Trang)
//   - English spans    -> Native English edge-tts neural voices matched by gender/timbre:
//       teacher: en-US-AvaNeural, minh: en-US-BrianNeural, lan: en-US-EmmaNeural
//   - NEVER feeds English words to the Vietnamese TTS model!
//
// Usage:
//   node tools/listening-test/voice.mjs [--test test-2] --audit --all
//   node tools/listening-test/voice.mjs [--test test-2] --only l22-wrong-A,l21-wrong-A
//   node tools/listening-test/voice.mjs [--test test-2] --all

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
const OUT =
  testSlug === "test-1"
    ? path.join(ROOT, "public/listening-test/audio")
    : path.join(ROOT, "public/listening-test/audio", testSlug);
const MAP =
  testSlug === "test-1"
    ? path.join(ROOT, "src/listening-test/audio.json")
    : path.join(DATA_DIR, "audio.json");
const URL_PREFIX = testSlug === "test-1" ? "/listening-test/audio" : `/listening-test/audio/${testSlug}`;
const CACHE = path.join(import.meta.dirname, ".cache");
const VIENEU_BATCH = path.join(ROOT, "tools/writing-demo/vieneu_batch.py");
const EN_TTS_BATCH = path.join(ROOT, "tools/ielts-test/en_tts_batch.py");

const VIENEU_PY =
  process.env.VIENEU_PYTHON ||
  "/Users/nk/.gemini/antigravity/brain/74f594f4-9288-4a4d-806e-2880ea8bdc87/scratch/vieneu-venv/bin/python3";
const EDGE_PY =
  process.env.EDGE_PYTHON ||
  "/Users/nk/.gemini/antigravity/brain/74f594f4-9288-4a4d-806e-2880ea8bdc87/scratch/tts-venv/bin/python3";
const FFMPEG =
  process.env.FFMPEG_BIN ||
  "/Users/nk/.gemini/antigravity/brain/74f594f4-9288-4a4d-806e-2880ea8bdc87/scratch/vieneu-venv/bin/ffmpeg";

const audit = args.includes("--audit");
const demoOnly = args.includes("--demo");
const fresh = args.includes("--fresh");
const teacherVoice = opt("--teacher-voice") ?? "Trúc Ly";
const only = opt("--only")?.split(",");

const VI_VOICES = { teacher: teacherVoice, minh: "Hải Đăng", lan: "Đoan Trang" };
const EN_VOICES = {
  teacher: "en-US-AvaNeural",
  minh: "en-US-BrianNeural",
  lan: "en-US-EmmaNeural",
};
const EN_RATE = "+4%";

const PAUSE = { ",": 0.16, ";": 0.22, ":": 0.22, ".": 0.34, "!": 0.34, "?": 0.38, "…": 0.28 };
const SWITCH_PAUSE = 0.03;
const MAX_VI_CHARS = 210;
const CACHE_VER = "v3-native-en";
const TARGET_LUFS = -17;
const TRIM =
  "silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse";

const DEMO_WRONG = {
  2: "DEFAULT", 4: "DEFAULT", 6: "DEFAULT", 8: "DEFAULT", 11: "A", 14: "A", 15: "B",
  18: "A", 22: "A", 23: "A", 29: "B", 32: "DEFAULT", 36: "TYPO", 40: "BLANK",
};

const VI_DIACRITIC_RE = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;

const VI_ASCII_OK = new Set([
  "anh", "ban", "bao", "bi", "boi", "ca", "cach", "can", "cao", "cau", "cha", "chi",
  "chinh", "cho", "chon", "chu", "chua", "chung", "chuyen", "co", "con", "cong", "cu",
  "cua", "cung", "da", "dan", "danh", "dau", "day", "de", "dem", "den", "di", "diem",
  "dieu", "do", "doc", "doi", "don", "dong", "du", "dung", "duoc", "duong", "em", "gan",
  "gap", "ghi", "gia", "giai", "giam", "gian", "giang", "giao", "giay", "gio", "gioi",
  "giu", "giua", "giup", "goc", "goi", "gom", "hai", "hay", "het", "hien", "hieu", "hinh",
  "hoa", "hoac", "hoan", "hoc", "hoi", "hon", "hop", "huong", "in", "it", "ke", "kem",
  "kenh", "ket", "khac", "khai", "khao", "khi", "kho", "khoa", "khoan", "khoang", "khong",
  "kieu", "kinh", "la", "lai", "lam", "lan", "lay", "le", "len", "lien", "liet", "loai",
  "loi", "lon", "luon", "ly", "ma", "mai", "man", "mang", "mat", "mau", "may", "me", "minh",
  "mo", "moi", "mon", "mot", "mua", "muc", "muon", "nam", "nan", "nay", "nen", "neu", "ngay",
  "nghe", "nghi", "nghia", "ngoai", "ngon", "ngu", "ngung", "nguoc", "nguoi", "nguyen", "nha",
  "nhac", "nham", "nhan", "nhanh", "nhau", "nhe", "nhi", "nhieu", "nhin", "nho", "nhom", "nhu",
  "nhung", "no", "noi", "nop", "nuoc", "o", "on", "ong", "phai", "phan", "phat", "phe", "phi",
  "phia", "pho", "phong", "phu", "phuc", "phut", "qua", "quan", "quang", "quay", "quen", "ra",
  "ran", "rang", "rat", "rieng", "ro", "roi", "rong", "sa", "sai", "san", "sang", "sao", "sau",
  "se", "so", "som", "song", "su", "sua", "suot", "suy", "ta", "tach", "tai", "tam", "tang",
  "tao", "tap", "tat", "tay", "ten", "tha", "thach", "thai", "tham", "than", "thang", "thanh",
  "thao", "thap", "that", "thay", "the", "them", "theo", "thi", "thich", "thieu", "tho", "thoi",
  "thon", "thong", "thu", "thua", "thuan", "thuat", "thuc", "thue", "thuy", "ti", "tich", "tien",
  "tieng", "tiep", "tiet", "tieu", "tim", "tin", "tinh", "to", "toan", "toi", "tom", "tong",
  "tra", "trai", "tran", "trang", "tranh", "tre", "tren", "tri", "trieu", "trinh", "tro", "trong",
  "tru", "truc", "trung", "truoc", "truong", "tu", "tuan", "tuc", "tuoi", "tuong", "tuy", "va",
  "vai", "van", "vao", "ve", "vi", "viec", "vien", "viet", "vinh", "vo", "voi", "vong", "vu",
  "vua", "vui", "vung", "xa", "xac", "xay", "xem", "xep", "xet", "xin", "xo", "xong", "xu",
  "xuat", "xung", "y", "yeu", "bay", "chac", "cham", "chan", "chao", "chap", "chat", "chay",
  "che", "chep", "chiet", "chot", "chuc", "cuc", "dam", "dang", "dat", "deu", "dinh", "doan",
  "duoi", "ghep", "giong", "hang", "hung", "khoanh", "khu", "khuc", "khung", "kien", "kiem",
  "ky", "lang", "lap", "lech", "lieu", "linh", "loc", "long", "luat", "luc", "luong", "luot",
  "luu", "mach", "manh", "meo", "mien", "moc", "muoi", "nang", "nap", "ngan", "ngang", "ngoi",
  "ngot", "nhay", "nhiet", "nhim", "nhon", "nien", "nong", "nuoi", "op", "pham", "phep", "phien",
  "phim", "phuong", "pin", "quanh", "que", "quyen", "quyet", "ranh", "rap", "ret", "rom", "ru",
  "rua", "rung", "sach", "sap", "sat", "say", "sen", "set", "sinh", "soan", "soat", "soc", "soi",
  "son", "sot", "suc", "sung", "suon", "tac", "tan", "tep", "thau", "then", "thit", "thoa",
  "thop", "thot", "thun", "thung", "thuoc", "thuong", "thuyet", "tiem", "tiec", "toc", "ton",
  "tot", "trach", "tram", "trao", "trat", "trau", "treo", "tron", "tuot", "tuyen", "uon", "uong",
  "uu", "vac", "vang", "vat", "vay", "ven", "vet", "voc", "von", "vot", "vuon", "vuong", "vuot",
  "xam", "xan", "xao", "xau", "xe", "xen", "xoa", "xoay", "xoi", "xom", "xot", "xuoi", "xuong",
  "xuyen", "chia", "khen",
]);

const EN_TERMS = [
  "IELTS Listening", "IELTS", "Part 1", "Part 2", "Part 3", "Part 4",
  "Harbourview", "Marston", "Beacon Road", "kayaking", "beginner", "Thursday", "Tuesday",
  "Friday", "Monday", "Wednesday", "Saturday", "Sunday", "cafe", "towel", "cycling",
  "intermediate", "advanced", "evening", "morning", "afternoon", "Palm House", "Rose Pergola",
  "Education Centre", "Children's Trail", "Seed Shop", "sturdy", "midday", "perk", "benefit",
  "relocated", "seating", "bench area", "moved forward", "push back", "postpone",
  "literature review", "appendix", "delete", "remove", "feature", "presentation", "uncluttered",
  "rather than", "limitation", "fieldwork snag", "fieldwork", "snag", "skim", "caught us off guard",
  "temperature", "seventy", "seventeen", "lighting", "lightning", "basil", "transport",
  "pesticides", "sensors", "electricity", "ventilation", "mould outbreaks", "mould", "backup",
  "reliable", "dependable", "sharply reduces", "drastically cutting", "fewer", "track",
  "Transcript", "transcript", "audio", "Matching", "ONE WORD", "definitely", "Actually",
  "actually", "instead", "but", "however", "sorry, no", "wait, no", "used to be",
  "originally wanted", "aren't included", "lend you", "wasn't", "Agreed", "Definitely",
  "Dr. Evans", "Maya", "Oliver", "Claire", "Daniel", "cost", "deep pits", "sample bags",
  "boats", "map", "chart", "slides", "slide", "written report", "report", "plants", "plant",
  "water", "garden", "gardens", "park", "cafe", "membership", "locker", "lockers", "shower",
  "showers", "helmets", "helmet", "jacket", "jackets", "shoes", "boots", "gloves", "bottle",
  "lunch", "snacks", "parking", "bus", "train", "station", "entrance", "gate", "north", "south",
  "east", "west", "left", "right", "opposite", "next to", "behind", "corner", "bridge", "river",
  "lake", "pond", "path", "trail", "shop", "desk", "office", "room", "hall", "tour", "guide",
  "booking", "deposit", "discount", "email", "phone", "number", "spelling", "plural", "singular",
  "number", "date", "time", "month", "week", "hour", "hours", "minutes", "minute", "paraphrase",
  "keyword", "keywords", "distractor", "distractors", "synonym", "synonyms", "passive", "active",
  "pause", "stress", "accent", "ending", "endings", "limit", "blank", "typo", "note", "notes",
  "form", "table", "label", "option", "options", "choice", "choices", "answer", "answers",
  "question", "questions", "farm", "farming", "underground", "hydroponic", "hydroponics",
  "vertical", "crop", "crops", "herb", "herbs", "soil", "LED", "light", "lights", "humidity",
  "moisture", "power", "fuel", "waste", "food", "fresh", "urban", "city", "cities", "cost",
  "costs", "price", "money", "cheap", "expensive", "clean", "green", "safe", "fast", "slow",
  "tide", "tides", "sand", "beach", "plastic", "plastics", "microplastics", "ocean", "sea",
  "marine", "fish", "shellfish", "water", "net", "nets", "bags", "bag", "pits", "pit",
  "line", "lines", "surface", "top", "layer", "deep", "short", "long", "big", "small",
  "only", "all", "most", "some", "many", "few", "more", "less", "first", "second", "last",
  "old", "new", "cancel", "cancelled", "change", "changed", "wrong", "right", "correct",
  "true", "false", "not", "no", "yes", "now", "later", "earlier", "soon", "before", "after",
  "because", "although", "therefore", "example", "reason", "result", "problem", "solution",
  "club", "member", "members", "group", "groups", "class", "classes", "team", "staff",
  "student", "students", "tutor", "lecture", "research", "project", "study", "data",
  "equipment", "gear", "rent", "hire", "free", "included", "extra", "fee", "fees",
  "refund", "card", "cash", "check", "online", "website", "link", "app", "name", "address",
  "road", "street", "postcode", "code", "postcode", "colour", "color", "size", "type",
  "level", "day", "days", "year", "years", "per", "month", "months", "season", "summer",
  "winter", "spring", "autumn", "weather", "rain", "wind", "sun", "warm", "cold", "hot",
  "dry", "wet", "indoor", "indoors", "outdoor", "outdoors", "noise", "quiet", "busy", "open",
  "closed", "close", "start", "starts", "end", "ends", "finish", "move", "moved", "replace",
  "replaced", "plan", "planned", "decide", "decided", "agree", "agreed", "prefer", "wanted",
  "originally", "initially", "convinced", "suggested", "thought", "remember", "forgot",
  "warning", "danger", "risk", "health", "energy", "growth", "yield", "harvest", "market",
  "local", "distance", "miles", "metres", "meters", "kilometres", "centimetres", "percent",
  "degrees", "pounds", "dollars", "euros", "zero", "double", "triple", "oh",
  "Form", "Listening", "October", "twelfth", "sandwich", "bring forward", "push back",
  "went", "Some people", "main", "this", "time", "used", "before", "last", "year", "now",
  "back", "forward", "move", "bring", "push", "people", "some",
  "NO MORE THAN TWO WORDS AND OR A NUMBER", "NO MORE THAN TWO WORDS", "TWO WORDS",
  "MORE", "NUMBER", "WORDS", "TWO", "enty", "ture",
];

const EN_RE = new RegExp(
  `(?<![\\p{L}{])(${[...new Set(EN_TERMS)]
    .sort((a, b) => b.length - a.length)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("|")})(?![\\p{L}}])`,
  "giu",
);

function normalizeEnTitle(en) {
  return en
    .replace(/\bNOT GIVEN\b/g, "Not Given")
    .replace(/\bTRUE\b/g, "True")
    .replace(/\bFALSE\b/g, "False")
    .replace(/\bYES\b/g, "Yes")
    .replace(/\bNO\b/g, "No")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanForSpeech(s) {
  return s
    .replace(/\*\*/g, "")
    .replace(/\*/g, "")
    // Convert “A (cost)” -> A “cost” (choice letter in Vietnamese, English gloss in English!)
    .replace(/“([A-H])\s*\(([^)]+)\)”/g, (_, lettr, gloss) =>
      VI_DIACRITIC_RE.test(gloss) ? `${lettr} (${gloss})` : `${lettr} “${gloss}”`,
    )
    // Convert “A — Keep only...” -> A, “Keep only...”
    .replace(/“([A-H])\s*[—–-]\s*([^”]+)”/g, (_, lettr, rest) =>
      VI_DIACRITIC_RE.test(rest) ? `${lettr}, ${rest}` : `${lettr}, “${rest}”`,
    )
    // Keep bare single choice letters “A”..“H” in Vietnamese
    .replace(/“([A-H])”/g, "$1")
    // Keep pure-English slash/plus lists intact as English!
    .replace(/“([^”]+)”/g, (full, inner) => {
      if (VI_DIACRITIC_RE.test(inner)) return inner;
      return `“${inner.replace(/\s*\/\s*/g, ", ").replace(/\s*\+\s*/g, " and ").replace(/\s*→\s*/g, ", ").replace(/\s*=\s*/g, ", ")}”`;
    })
    .replace(/(^|\s)'([A-Za-z][A-Za-z0-9 -]*)'/g, "$1“$2”")
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, "$1 đến $2")
    .replace(/\bQ(\d+)\b/g, "câu $1")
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
        return `{{${normalizeEnTitle(inner)}}}`;
      }
      return part.replace(EN_RE, (_, m) => `{{${normalizeEnTitle(m)}}}`);
    })
    .join("")
    .replace(/\}\}\s+\{\{/g, " ")
    .replace(/\{\{\s*\}\}/g, "")
    .trim();
}

function splitLongVi(text) {
  if (text.length <= MAX_VI_CHARS) return [{ text, pause: null }];
  const mid = text.length / 2;
  let bestIdx = -1;
  let bestDist = Infinity;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "," || text[i] === ";" || text[i] === ":") {
      const dist = Math.abs(i - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
  }
  if (bestIdx === -1) return [{ text, pause: null }];
  const mark = text[bestIdx];
  const left = text.slice(0, bestIdx + 1).trim();
  const right = text.slice(bestIdx + 1).trim();
  return [
    ...splitLongVi(left).map((c, i, arr) =>
      i === arr.length - 1 ? { text: c.text, pause: PAUSE[mark] ?? 0.16 } : c,
    ),
    ...splitLongVi(right),
  ];
}

function buildSegments(say) {
  const marked = markEnglish(say);
  const rawSegs = [];
  for (const part of marked.split(/(\{\{.+?\}\})/g)) {
    if (!part) continue;
    if (part.startsWith("{{") && part.endsWith("}}")) {
      const en = part.slice(2, -2).trim();
      if (en && /[A-Za-z0-9]/.test(en)) rawSegs.push({ lang: "en", text: en });
    } else {
      const mLead = part.match(/^([.,;:!?…]+)\s*(.*)$/s);
      if (mLead && rawSegs.length) {
        rawSegs[rawSegs.length - 1].trail = (rawSegs[rawSegs.length - 1].trail ?? "") + mLead[1];
        const rest = mLead[2].trim();
        if (rest && /[\p{L}\p{N}]/u.test(rest)) rawSegs.push({ lang: "vi", text: rest });
      } else {
        const trimmed = part.trim();
        if (trimmed && /[\p{L}\p{N}]/u.test(trimmed)) rawSegs.push({ lang: "vi", text: trimmed });
        else if (trimmed && rawSegs.length && /[.,;:!?…]/.test(trimmed)) {
          rawSegs[rawSegs.length - 1].trail = (rawSegs[rawSegs.length - 1].trail ?? "") + trimmed;
        }
      }
    }
  }

  const out = [];
  for (let i = 0; i < rawSegs.length; i++) {
    const seg = rawSegs[i];
    const isLast = i === rawSegs.length - 1;
    const trail = (seg.trail ?? "").trim();
    const endChar = trail.slice(-1) || seg.text.match(/[.,;:!?…]+$/)?.[0]?.slice(-1) || "";
    const pause = isLast ? 0 : PAUSE[endChar] ?? SWITCH_PAUSE;

    if (seg.lang === "en") {
      const enText = seg.text + (/[.!?…]$/.test(seg.text) ? "" : trail && /[!?]/.test(trail) ? trail[0] : "");
      out.push({ lang: "en", text: enText, pause });
    } else {
      const viText = seg.text.replace(/[“”"]/g, "").trim();
      const pieces = splitLongVi(viText);
      for (let j = 0; j < pieces.length; j++) {
        const isLastPiece = j === pieces.length - 1;
        out.push({
          lang: "vi",
          text: pieces[j].text,
          pause: isLastPiece ? pause : pieces[j].pause ?? 0.16,
        });
      }
    }
  }
  return out;
}

function findSuspectEnInVi(viText) {
  const hits = [];
  for (const raw of viText.split(/[\s,.;:!?()\[\]“”"'–-]+/)) {
    const w = raw.trim();
    if (!w || !/^[A-Za-z]+$/.test(w)) continue;
    const lw = w.toLowerCase();
    if (lw.length === 1) continue;
    if (VI_ASCII_OK.has(lw)) continue;
    if (
      /[fjwz]/i.test(w) ||
      /(tion|sion|ment|ness|able|ible|ence|ance|ing|ed|ity|ous|ive|ph|th|sh|wh|ck|qu|oo|ee|ea|st|sp|sc|pr|br|tr|dr|cr|gr|pl|bl|cl|fl|gl|sl)$/i.test(w) ||
      lw.length >= 4
    ) {
      hits.push(w);
    }
  }
  return hits;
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
  return [...p1.PART_1_GROUPS, ...p2.PART_2_GROUPS, ...p3.PART_3_GROUPS, ...p4.PART_4_GROUPS].flatMap(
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
  const r = spawnSync(FFMPEG, [
    "-hide_banner", "-nostats", "-i", file,
    "-af", `${TRIM},ebur128=framelog=quiet`, "-f", "null", "-",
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
    lines.push({ key: `l${q.number}-wrong-${safeKey}`, who: "teacher", say: q.wrongByChoice[bKey].teacherLine });
  } else {
    for (const [bKey, branch] of Object.entries(q.wrongByChoice)) {
      const safeKey = bKey.replace(/[^A-Za-z0-9_-]/g, "_");
      lines.push({ key: `l${q.number}-wrong-${safeKey}`, who: "teacher", say: branch.teacherLine });
    }
  }
  lines.push({
    key: `l${q.number}-correct`,
    who: "teacher",
    say: `Chính xác! Bạn nghe chuẩn câu ${q.number}. ${q.coreExplanation.locateLine}`,
  });
  lines.push({ key: `l${q.number}-answer`, who: "teacher", say: q.coreExplanation.answerLine });
  if (q.coreExplanation.peerWho && q.coreExplanation.peerLine) {
    lines.push({ key: `l${q.number}-peer`, who: q.coreExplanation.peerWho, say: q.coreExplanation.peerLine });
  }
  for (const qa of q.studentQA) {
    lines.push({ key: qa.id, who: "teacher", say: qa.a });
  }
}

const activeLines = only ? lines.filter((l) => only.includes(l.key)) : lines;

if (audit) {
  let badQuotes = 0;
  let badSyms = 0;
  const leakWords = new Map();
  for (const l of activeLines) {
    const segs = buildSegments(l.say);
    for (const seg of segs) {
      if (seg.lang === "en") {
        if (VI_DIACRITIC_RE.test(seg.text)) {
          console.log(`[VI_IN_EN] ${l.key} -> ${seg.text}`);
          badQuotes++;
        }
      } else {
        if (/[{}*\/→↔=+&]/.test(seg.text)) {
          console.log(`[RAW_SYM] ${l.key} -> ${seg.text}`);
          badSyms++;
        }
        for (const w of findSuspectEnInVi(seg.text)) {
          const prev = leakWords.get(w) ?? [];
          if (prev.length < 2) prev.push(l.key);
          leakWords.set(w, prev);
        }
      }
    }
  }
  if (leakWords.size > 0) {
    console.log(`[EN_IN_VI] ${leakWords.size} suspicious unmarked words in Vietnamese segments:`);
    for (const [w, keys] of [...leakWords.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
      console.log(`  - ${w} (${keys.join(", ")})`);
    }
  }
  console.log(`Audited ${activeLines.length} Listening lines: ${badQuotes} VI_IN_EN, ${badSyms} RAW_SYM, ${leakWords.size} EN_IN_VI.`);
  console.log("Sample hybrid segments:");
  for (const l of activeLines.slice(0, 4)) {
    console.log(
      `  [${l.key} | ${l.who}]`,
      buildSegments(l.say).map((s) => `${s.lang}:${JSON.stringify(s.text)}`).join(" | "),
    );
  }
  process.exit(badQuotes + badSyms + leakWords.size > 0 ? 1 : 0);
}

fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

for (const l of activeLines) {
  const viVoice = VI_VOICES[l.who];
  const enVoice = EN_VOICES[l.who];
  l.parts = buildSegments(l.say).map((seg) => {
    const ext = seg.lang === "en" ? ".mp3" : ".wav";
    const voice = seg.lang === "en" ? enVoice : viVoice;
    const key = seg.lang === "en" ? `${CACHE_VER}|en|${voice}|${EN_RATE}|${seg.text}` : `${CACHE_VER}|vi|${voice}|${seg.text}`;
    return { ...seg, voice, file: path.join(CACHE, sha(key) + ext) };
  });
}

const viJobs = activeLines
  .flatMap((l) => l.parts)
  .filter((p) => p.lang === "vi")
  .filter((p, i, all) => (fresh || !fs.existsSync(p.file)) && all.findIndex((q) => q.file === p.file) === i);

const enJobs = activeLines
  .flatMap((l) => l.parts)
  .filter((p) => p.lang === "en")
  .filter((p, i, all) => (fresh || !fs.existsSync(p.file)) && all.findIndex((q) => q.file === p.file) === i);

console.log(`${activeLines.length} Listening lines | ${viJobs.length} new VI (VieNeu) + ${enJobs.length} new EN (Edge-TTS)`);

if (enJobs.length) {
  const spec = path.join(CACHE, "en_jobs.json");
  fs.writeFileSync(
    spec,
    JSON.stringify({ jobs: enJobs.map(({ text, voice, file }) => ({ text, voice, rate: EN_RATE, out: file })) }),
  );
  const r = spawnSync(EDGE_PY, [EN_TTS_BATCH, spec], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

if (viJobs.length) {
  const spec = path.join(CACHE, "vi_jobs.json");
  fs.writeFileSync(
    spec,
    JSON.stringify({ jobs: viJobs.map(({ text, voice, file }) => ({ text, voice, out: file })) }),
  );
  const r = spawnSync(VIENEU_PY, [VIENEU_BATCH, spec], { stdio: "inherit" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const map = fs.existsSync(MAP) ? JSON.parse(fs.readFileSync(MAP, "utf8")) : {};
for (const l of activeLines) {
  const inputs = l.parts.flatMap((p) => ["-i", p.file]);
  const filt =
    l.parts
      .map((p, i) => {
        const rawGain = TARGET_LUFS - lufs(p.file);
        const gain = (p.lang === "en" ? Math.max(-10, Math.min(10, rawGain)) : Math.max(-12, Math.min(16, rawGain))).toFixed(1);
        return `[${i}:a]aresample=44100,aformat=sample_fmts=fltp:channel_layouts=mono,${TRIM},volume=${gain}dB,apad=pad_dur=${p.pause}[a${i}]`;
      })
      .join(";") +
    `;${l.parts.map((_, i) => `[a${i}]`).join("")}concat=n=${l.parts.length}:v=0:a=1,alimiter=limit=0.9:level=false[out]`;
  const mp3 = path.join(OUT, `${l.key}.mp3`);
  run(FFMPEG, [
    "-y", "-v", "error", ...inputs,
    "-filter_complex", filt, "-map", "[out]",
    "-ac", "1", "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "64k", mp3,
  ]);
  map[l.key] = `${URL_PREFIX}/${l.key}.mp3?v=${sha(fs.readFileSync(mp3)).slice(0, 8)}`;
}

fs.writeFileSync(MAP, JSON.stringify(Object.fromEntries(Object.entries(map).sort()), null, 2) + "\n");
console.log(`Wrote ${activeLines.length} native-bilingual MP3s to ${OUT} and updated ${MAP}`);
