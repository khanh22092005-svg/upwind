// Full IELTS Academic Reading Mock Test data (3 passages, 40 questions).
//
// Passages and base question structure adapted under the MIT License from:
//   https://github.com/sifu-ewu/ielts-reading-mock-test
//   Copyright (c) 2026 sifu-ewu
//
// Vietnamese per-choice teacher feedback, UpWind error-code taxonomy (T0–T7, E5, BLANK),
// paraphrase maps, evidence spans, and pre-coded student Q&A added by UpWind.

import type { Passage, ReadingQuestion, ReadingTest } from "../types";
import { PASSAGE_1, PASSAGE_1_GROUPS } from "./passage1";
import { PASSAGE_2, PASSAGE_2_GROUPS } from "./passage2";
import { PASSAGE_3, PASSAGE_3_GROUPS } from "./passage3";

export const READING_TEST: ReadingTest = {
  id: "ielts-academic-reading-demo-1",
  slug: "reading-test",
  title: "IELTS Academic Reading · Full Mock Test #1",
  subtitle: "3 Passages · 40 Questions · 60 Minutes · Chữa bài trực tiếp cùng Cô Anh Thư",
  durationMinutes: 60,
  sourceNote:
    "Bài đọc chuyển thể theo MIT License từ sifu-ewu/ielts-reading-mock-test; hệ thống dẫn chứng, phân tích bẫy sai và bài giảng chi tiết do UpWind biên soạn.",
  passages: [PASSAGE_1, PASSAGE_2, PASSAGE_3],
  groups: [...PASSAGE_1_GROUPS, ...PASSAGE_2_GROUPS, ...PASSAGE_3_GROUPS],
};

export const ALL_QUESTIONS: ReadingQuestion[] = READING_TEST.groups.flatMap((g) => g.questions);

export const PASSAGE_BY_ID: Record<string, Passage> = Object.fromEntries(
  READING_TEST.passages.map((p) => [p.id, p]),
);

export const QUESTION_BY_NUM: Record<number, ReadingQuestion> = Object.fromEntries(
  ALL_QUESTIONS.map((q) => [q.number, q]),
);
