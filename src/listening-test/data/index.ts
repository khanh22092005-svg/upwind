// Full 4-Part, 40-Question IELTS Listening Mock Test data (original UpWind practice test).

import type { ListeningPart, ListeningQuestion, ListeningTest, TimestampsMap } from "../types";
import { PART_1, PART_1_GROUPS } from "./part1";
import { PART_2, PART_2_GROUPS } from "./part2";
import { PART_3, PART_3_GROUPS } from "./part3";
import { PART_4, PART_4_GROUPS } from "./part4";
import timestampsJson from "./timestamps.json";

export const LISTENING_TEST: ListeningTest = {
  id: "ielts-listening-demo-1",
  slug: "listening-test",
  title: "IELTS Listening · Full Mock Test #1",
  subtitle: "4 Parts · 40 Questions · Đa giọng Anh–Úc–Mỹ · Nghe lại dẫn chứng & so Transcript trực tiếp",
  durationMinutes: 30,
  soundCheckAudioUrl: "/listening-test/exam/sound-check.mp3",
  sourceNote:
    "Đề luyện 4 Parts (40 câu) do UpWind biên soạn với audio đa giọng Anh–Úc–Mỹ, hỗ trợ phát lại từng đoạn dẫn chứng trên Transcript kèm phần chữa bài trực tiếp của Cô Anh Thư.",
  parts: [PART_1, PART_2, PART_3, PART_4],
  groups: [...PART_1_GROUPS, ...PART_2_GROUPS, ...PART_3_GROUPS, ...PART_4_GROUPS],
};

export const ALL_LISTENING_QUESTIONS: ListeningQuestion[] = LISTENING_TEST.groups.flatMap(
  (g) => g.questions,
);

export const PART_BY_ID: Record<string, ListeningPart> = Object.fromEntries(
  LISTENING_TEST.parts.map((p) => [p.id, p]),
);

export const LISTENING_Q_BY_NUM: Record<number, ListeningQuestion> = Object.fromEntries(
  ALL_LISTENING_QUESTIONS.map((q) => [q.number, q]),
);

export const TIMESTAMPS: TimestampsMap = timestampsJson as TimestampsMap;
