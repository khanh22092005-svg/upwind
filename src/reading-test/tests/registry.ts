// Multi-test registry for /reading-test/?test=<slug>.
// Keeps test-1 synchronous for zero-flash default load; additional tests lazy-load via dynamic import().

import audioMap1 from "../audio.json";
import { READING_TEST } from "../data";
import type { Passage, ReadingQuestion, ReadingTest } from "../types";

export interface ReadingTestBundle {
  slug: string;
  storageKey: string;
  test: ReadingTest;
  audioMap: Record<string, string>;
  allQuestions: ReadingQuestion[];
  passageById: Record<string, Passage>;
  questionByNum: Record<number, ReadingQuestion>;
}

export function buildReadingBundle(
  slug: string,
  test: ReadingTest,
  audioMap: Record<string, string>,
): ReadingTestBundle {
  const allQuestions = test.groups.flatMap((g) => g.questions);
  return {
    slug,
    storageKey: slug === "test-1" ? "upwind-reading-test-v1" : `upwind-reading-${slug}-v1`,
    test,
    audioMap,
    allQuestions,
    passageById: Object.fromEntries(test.passages.map((p) => [p.id, p])),
    questionByNum: Object.fromEntries(allQuestions.map((q) => [q.number, q])),
  };
}

export const DEFAULT_READING_BUNDLE: ReadingTestBundle = buildReadingBundle(
  "test-1",
  READING_TEST,
  audioMap1 as Record<string, string>,
);

type LazyReadingLoader = () => Promise<{
  READING_TEST: ReadingTest;
  AUDIO_MAP: Record<string, string>;
}>;

// Registered lazy tests (tools/ielts-test/new-test.mjs appends entries here automatically)
const LAZY_TESTS: Record<string, LazyReadingLoader> = {};

export function resolveReadingTestSlug(): string {
  if (typeof window === "undefined") return "test-1";
  const raw = new URLSearchParams(window.location.search).get("test")?.trim().toLowerCase();
  if (!raw || raw === "test-1") return "test-1";
  return raw in LAZY_TESTS ? raw : "test-1";
}

export function isSyncReadingSlug(slug: string): boolean {
  return slug === "test-1" || !(slug in LAZY_TESTS);
}

export async function loadReadingBundle(slug: string): Promise<ReadingTestBundle> {
  const loader = LAZY_TESTS[slug];
  if (!loader) return DEFAULT_READING_BUNDLE;
  const mod = await loader();
  return buildReadingBundle(slug, mod.READING_TEST, mod.AUDIO_MAP);
}
