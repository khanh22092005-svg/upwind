#!/usr/bin/env node
// Hybrid bilingual audio pipeline (v3-native-en) for /reading-test/:
//   - Vietnamese spans -> VieNeu-TTS v3 Turbo (Cô Anh Thư: Trúc Ly, Minh: Hải Đăng, Lan: Đoan Trang)
//   - English spans    -> Native English edge-tts neural voices matched by gender/timbre:
//       teacher: en-US-AvaNeural, minh: en-US-BrianNeural, lan: en-US-EmmaNeural
//   - NEVER feeds English words to the Vietnamese TTS model!
//   - Trims silence tightly, loudness-matches every segment to -17 LUFS, stitches seamlessly to mono 44.1kHz 64kbps MP3.
//
// Usage:
//   node tools/reading-test/voice.mjs [--test test-2] --audit --all
//   node tools/reading-test/voice.mjs [--test test-2] --only q2-wrong-vi,q24-wrong-OVER_LIMIT
//   node tools/reading-test/voice.mjs [--test test-2] --all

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
    ? path.join(ROOT, "src/reading-test/data")
    : path.join(ROOT, "src/reading-test/tests", testSlug);
const OUT =
  testSlug === "test-1"
    ? path.join(ROOT, "public/reading-test/audio")
    : path.join(ROOT, "public/reading-test/audio", testSlug);
const MAP =
  testSlug === "test-1"
    ? path.join(ROOT, "src/reading-test/audio.json")
    : path.join(DATA_DIR, "audio.json");
const URL_PREFIX = testSlug === "test-1" ? "/reading-test/audio" : `/reading-test/audio/${testSlug}`;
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
const SENT_END = /[.!?…]+$/;
const MID_BREAK = /[,;:]+$/;
const MAX_VI_CHARS = 210;
const CACHE_VER = "v3-native-en";
const TARGET_LUFS = -17;
const TRIM =
  "silenceremove=start_periods=1:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_threshold=-42dB,areverse";

const DEMO_WRONG = {
  2: "vi", 4: "ii", 7: "TRUE", 8: "TRUE", 10: "DEFAULT", 13: "BLANK",
  14: "A", 16: "C", 24: "OVER_LIMIT", 28: "YES", 31: "NO", 32: "C",
  38: "TYPO", 40: "TYPO",
};

const ROMAN_VI = {
  i: "một la mã",
  ii: "hai la mã",
  iii: "ba la mã",
  iv: "bốn la mã",
  v: "năm la mã",
  vi: "sáu la mã",
  vii: "bảy la mã",
  viii: "tám la mã",
  ix: "chín la mã",
  x: "mười la mã",
};

const VI_DIACRITIC_RE = /[àáảãạăắằẳẵặâấầẩẫậèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵđ]/i;

// Common Vietnamese words without diacritics (prevent false positives in EN_IN_VI audit)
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
  "xuat", "xung", "y", "yeu", "nhung", "dung", "sau", "bay", "chac", "cham", "chan", "chao",
  "chap", "chat", "chay", "che", "chep", "chiet", "chot", "chuc", "chui", "cung", "cuoi", "cuc",
  "dam", "dang", "dat", "deu", "dinh", "doan", "dong", "duoi", "ghep", "giong", "guong", "hang",
  "hinh", "hung", "khoanh", "khu", "khuc", "khung", "kien", "kiem", "ky", "lang", "lap", "lech",
  "liem", "lieu", "linh", "loc", "long", "luat", "luc", "luong", "luot", "luu", "mach", "manh",
  "meo", "mien", "moc", "muoi", "nang", "nap", "ngan", "ngang", "ngao", "ngat", "ngau", "ngoi",
  "ngom", "ngot", "nha", "nhanh", "nhay", "nhem", "nhiep", "nhiet", "nhim", "nhon", "nhuong",
  "nien", "noan", "nong", "nuoi", "oai", "oan", "om", "op", "pham", "phang", "phep", "phien",
  "phim", "phuong", "pin", "quai", "quanh", "que", "quyen", "quyet", "rach", "ranh", "rap",
  "reo", "ret", "ria", "rieng", "rim", "rin", "ro", "rom", "ru", "rua", "ruc", "rung", "ruot",
  "sach", "sap", "sat", "say", "sen", "set", "siet", "sinh", "soan", "soat", "soc", "soi", "son",
  "sot", "suc", "sung", "suoi", "suon", "sup", "tac", "tan", "tang", "tat", "te", "tep", "tham",
  "than", "thap", "thau", "then", "thit", "thoa", "thoi", "thop", "thot", "thua", "thuc", "thun",
  "thung", "thuoc", "thuong", "thuyet", "tich", "tiem", "tiec", "tien", "tieng", "tim", "tinh",
  "toat", "toc", "toi", "tom", "ton", "top", "tot", "trach", "tram", "trao", "trat", "trau",
  "treo", "tret", "trinh", "tron", "trong", "truc", "trung", "truo", "tuoi", "tuot", "tuyen",
  "uon", "uong", "uu", "vac", "van", "vang", "vat", "vay", "ven", "vet", "vinh", "voc", "von",
  "vot", "vuon", "vuong", "vuot", "xac", "xam", "xan", "xao", "xap", "xau", "xe", "xen", "xiet",
  "xoa", "xoay", "xoc", "xoi", "xom", "xot", "xuoi", "xuong", "xuyen",
  // Common Vietnamese loan/proper/acronym words read fine in Vietnamese TTS
  "viet", "anh", "la", "ma", "cau", "sai", "dung",
  "chim", "huynh", "khen", "phun", "xanh", "virus",
]);

const EN_TERMS = [
  "Matching Headings", "Matching Information", "Matching Features", "Matching Info",
  "Summary Completion", "Note Completion", "Short Answer", "Multiple Choice",
  "True, False, Not Given", "Yes, No, Not Given", "Universal Grammar", "Reading Passage",
  "IELTS Reading", "IELTS", "UpWind", "Paragraph", "Passage", "NOT GIVEN", "Not Given",
  "TRUE", "FALSE", "YES", "NO", "Skinner", "Chomsky", "Tomasello", "bioluminescence",
  "luciferin", "luciferase", "anglerfish", "transpiration", "counter-illumination",
  "paraphrase", "paraphrased", "scan", "scanning", "skim", "skimming", "keyword", "keywords",
  "template", "reinforcement", "slate", "environment", "digital record", "water vapour",
  "particles of pollution", "microscopic particles", "microscopic", "pollution", "heat",
  "blue", "salt", "grammer", "grammar", "interaction", "attention", "reward", "imitation",
  "defence", "bait", "sweating", "greenery", "hospital", "traffic", "drain", "drains",
  "houses", "prices", "cold light", "ordinary light bulb", "fireflies", "squid", "predator",
  "mate", "meal", "not merely academic", "blank slate", "shared attention", "social interaction",
  "goed", "went", "molecule", "enzyme", "definition", "comparison", "mental health",
  "public health", "appearance", "economic value", "decoration", "wrong species", "human body",
  "winter ice", "harmful gases", "absorb", "trap", "seawater", "water", "colour", "sequence",
  "genes", "transferred into", "put into", "research purposes", "brighter than", "glowing lure",
  "rare", "common", "the rule", "high cost", "wastes energy", "wastes most of its energy",
  "find a suitable mate", "use light to hunt", "save a life", "chemical reaction", "in the ocean",
  "on land", "deep ocean", "iron", "heading", "headings", "distractor", "distractors",
  "synonym", "synonyms", "passive", "active", "plural", "singular", "word limit", "typo",
  "spelling", "noun", "verb", "adjective", "adverb", "grammar", "logic", "detail", "details",
  "idea", "ideas", "fact", "facts", "claim", "claims", "opinion", "views", "writer", "author",
  "study", "studies", "evidence", "quote", "result", "results", "effect", "cause", "causes",
  "reason", "reasons", "limit", "blank", "option", "options", "choice", "choices", "answer",
  "answers", "question", "questions", "summary", "note", "notes", "gap", "gaps", "blank",
  "rule", "tip", "tips", "trick", "test", "band", "score", "skill", "skills", "speed",
  "match", "matching", "label", "labels", "statement", "statements", "sentence", "sentences",
  "paragraph", "paragraphs", "passage", "passages", "text", "context", "tone", "focus",
  "meaning", "contrast", "similar", "opposite", "example", "examples", "process", "system",
  "energy", "light", "ocean", "sea", "fish", "tree", "trees", "city", "cities", "urban",
  "leaf", "leaves", "root", "roots", "soil", "rain", "flood", "floods", "air", "cool",
  "cooling", "shade", "temperature", "green", "nature", "natural", "living", "organism",
  "organisms", "species", "deep", "surface", "chemical", "reaction", "oxygen", "enzyme",
  "protein", "colour", "color", "bright", "dark", "glow", "glowing", "warning", "signal",
  "communicate", "communication", "child", "children", "baby", "babies", "adult", "adults",
  "brain", "innate", "language", "learn", "learning", "speak", "speaking", "word", "words",
  "error", "errors", "mistake", "mistakes", "theory", "theories", "research", "researchers",
  "scientist", "scientists", "science", "scientific", "data", "modern", "history", "future",
  "human", "humans", "social", "mind", "ability", "innate", "imitate", "behavior", "behaviour",
  "correct", "wrong", "false", "true", "given", "part", "type", "form", "key", "keys",
  "highlight", "highlighted", "marker", "markers", "notice", "check", "compare", "skip",
  "only", "most", "all", "never", "always", "some", "many", "few", "more", "less", "than",
  "not", "no", "but", "however", "although", "because", "therefore", "instead", "first",
  "second", "final", "early", "late", "high", "low", "big", "small", "long", "short",
  "new", "old", "best", "worst", "same", "different", "clear", "simple", "hard", "easy",
  "enviroment", "literary", "academic", "biology", "psychology", "linguistics",
  "No more than two words", "No more than three words", "One word only",
  "ONE WORD ONLY", "Heading", "Summary", "Scan", "Michael", "Noam", "copying",
  "rewarded", "force", "factor", "important", "matters", "every", "brighter",
  "least", "much", "re-in-force-ment", "en-vi-ron-ment", "gr-a-m-m-a-r",
  "gr", "ment", "enviroment",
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
    // Convert shorthand T/F/NG & Y/N/NG before slash replacement
    .replace(/\bT\/F\/NG\b/g, "“True, False, Not Given”")
    .replace(/\bY\/N\/NG\b/g, "“Yes, No, Not Given”")
    // Convert “vi (high cost)” -> vi “high cost” (so Roman numeral is spoken in Vietnamese and gloss in English!)
    .replace(/“([ivx]+)\s*\(([^)]+)\)”/gi, (_, r, gloss) => {
      const rv = ROMAN_VI[r.toLowerCase()] ?? r;
      return VI_DIACRITIC_RE.test(gloss) ? `${rv} (${gloss})` : `${rv} “${gloss}”`;
    })
    // Convert “A (cost)” -> A “cost” (choice letter in Vietnamese, gloss in English!)
    .replace(/“([A-H])\s*\(([^)]+)\)”/g, (_, lettr, gloss) =>
      VI_DIACRITIC_RE.test(gloss) ? `${lettr} (${gloss})` : `${lettr} “${gloss}”`,
    )
    // Convert “iii — How light...” -> ba la mã, “How light...”
    .replace(/“([ivx]+)\s*[—–-]\s*([^”]+)”/gi, (_, r, rest) => {
      const rv = ROMAN_VI[r.toLowerCase()] ?? r;
      return VI_DIACRITIC_RE.test(rest) ? `${rv}, ${rest}` : `${rv}, “${rest}”`;
    })
    // Convert bare Roman numerals in quotes “i”, “iii”, “vi”, “viii” -> Vietnamese
    .replace(/“([ivx]+)”/gi, (full, r) => ROMAN_VI[r.toLowerCase()] ?? full)
    // Keep bare single choice letters “A”..“H” in Vietnamese
    .replace(/“([A-H])”/g, "$1")
    // Keep pure-English slash/plus lists like “brighter than / most / least” or “imitation + reinforcement” intact as English!
    .replace(/“([^”]+)”/g, (full, inner) => {
      if (VI_DIACRITIC_RE.test(inner)) return inner;
      return `“${inner.replace(/\s*\/\s*/g, ", ").replace(/\s*\+\s*/g, " and ").replace(/\s*→\s*/g, ", ").replace(/\s*=\s*/g, ", ")}”`;
    })
    // Single-quoted English phrases like 'goed' or 'went'
    .replace(/(^|\s)'([A-Za-z][A-Za-z0-9 -]*)'/g, "$1“$2”")
    .replace(/(\d+)\s*[–-]\s*(\d+)/g, "$1 đến $2")
    .replace(/\bT([0-7])\b/g, "T $1")
    .replace(/\bE([1-6])\b/g, "E $1")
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

/** Parse marked string into ordered pure { lang: "vi" | "en", text, pause } segments. */
function buildSegments(say) {
  const marked = markEnglish(say);
  const rawSegs = [];
  for (const part of marked.split(/(\{\{.+?\}\})/g)) {
    if (!part) continue;
    if (part.startsWith("{{") && part.endsWith("}}")) {
      const en = part.slice(2, -2).trim();
      if (en && /[A-Za-z0-9]/.test(en)) {
        rawSegs.push({ lang: "en", text: en });
      }
    } else {
      // Attach any leading punctuation to the previous segment
      const mLead = part.match(/^([.,;:!?…]+)\s*(.*)$/s);
      if (mLead && rawSegs.length) {
        rawSegs[rawSegs.length - 1].trail = (rawSegs[rawSegs.length - 1].trail ?? "") + mLead[1];
        const rest = mLead[2].trim();
        if (rest && /[\p{L}\p{N}]/u.test(rest)) {
          rawSegs.push({ lang: "vi", text: rest });
        }
      } else {
        const trimmed = part.trim();
        if (trimmed && /[\p{L}\p{N}]/u.test(trimmed)) {
          rawSegs.push({ lang: "vi", text: trimmed });
        } else if (trimmed && rawSegs.length && /[.,;:!?…]/.test(trimmed)) {
          rawSegs[rawSegs.length - 1].trail = (rawSegs[rawSegs.length - 1].trail ?? "") + trimmed;
        }
      }
    }
  }

  // Merge adjacent same-language segments if no hard sentence break separates them
  const out = [];
  for (let i = 0; i < rawSegs.length; i++) {
    const seg = rawSegs[i];
    const isLast = i === rawSegs.length - 1;
    const trail = (seg.trail ?? "").trim();
    const endChar = trail.slice(-1) || seg.text.match(/[.,;:!?…]+$/)?.[0]?.slice(-1) || "";
    const pause = isLast ? 0 : PAUSE[endChar] ?? SWITCH_PAUSE;

    if (seg.lang === "en") {
      // Keep clean punctuation for natural prosody in Edge-TTS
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
    if (lw.length === 1) continue; // single choice letter A..H
    if (VI_ASCII_OK.has(lw)) continue;
    // Flag words containing foreign letters or English-looking patterns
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
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rt-data-"));
  for (const f of ["passage1.ts", "passage2.ts", "passage3.ts"]) {
    fs.writeFileSync(path.join(tmp, f), fs.readFileSync(path.join(DATA_DIR, f), "utf8"));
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
  const r = spawnSync(FFMPEG, [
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
      out.push({ key: `q${q.number}-wrong-${safeKey}`, who: "teacher", say: q.wrongByChoice[bKey].teacherLine });
    } else {
      for (const [bKey, branch] of Object.entries(q.wrongByChoice)) {
        const safeKey = bKey.replace(/[^A-Za-z0-9_-]/g, "_");
        out.push({ key: `q${q.number}-wrong-${safeKey}`, who: "teacher", say: branch.teacherLine });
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
      out.push({ key: `q${q.number}-peer`, who: q.coreExplanation.peerWho, say: q.coreExplanation.peerLine });
    }
    for (const qa of q.studentQA) {
      out.push({ key: qa.id, who: "teacher", say: qa.a });
    }
  }
  return only ? out.filter((l) => only.includes(l.key)) : out;
}

const questions = await loadQuestions();
const lines = buildLines(questions);

if (audit) {
  let badQuotes = 0;
  let badSyms = 0;
  const leakWords = new Map();
  for (const l of lines) {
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
  console.log(`Audited ${lines.length} Reading lines: ${badQuotes} VI_IN_EN, ${badSyms} RAW_SYM, ${leakWords.size} EN_IN_VI.`);
  console.log("Sample hybrid segments:");
  for (const l of lines.slice(0, 4)) {
    console.log(
      `  [${l.key} | ${l.who}]`,
      buildSegments(l.say).map((s) => `${s.lang}:${JSON.stringify(s.text)}`).join(" | "),
    );
  }
  process.exit(badQuotes + badSyms + leakWords.size > 0 ? 1 : 0);
}

fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

for (const l of lines) {
  const viVoice = VI_VOICES[l.who];
  const enVoice = EN_VOICES[l.who];
  l.parts = buildSegments(l.say).map((seg) => {
    const ext = seg.lang === "en" ? ".mp3" : ".wav";
    const voice = seg.lang === "en" ? enVoice : viVoice;
    const key = seg.lang === "en" ? `${CACHE_VER}|en|${voice}|${EN_RATE}|${seg.text}` : `${CACHE_VER}|vi|${voice}|${seg.text}`;
    return { ...seg, voice, file: path.join(CACHE, sha(key) + ext) };
  });
}

const viJobs = lines
  .flatMap((l) => l.parts)
  .filter((p) => p.lang === "vi")
  .filter((p, i, all) => (fresh || !fs.existsSync(p.file)) && all.findIndex((q) => q.file === p.file) === i);

const enJobs = lines
  .flatMap((l) => l.parts)
  .filter((p) => p.lang === "en")
  .filter((p, i, all) => (fresh || !fs.existsSync(p.file)) && all.findIndex((q) => q.file === p.file) === i);

console.log(`${lines.length} Reading lines | ${viJobs.length} new VI (VieNeu) + ${enJobs.length} new EN (Edge-TTS)`);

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
for (const l of lines) {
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
console.log(`Wrote ${lines.length} native-bilingual MP3s to ${OUT} and updated ${MAP}`);
