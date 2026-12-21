// Multi-test registry for /listening-test/?test=<slug>.
// Keeps test-1 synchronous for zero-flash default load; additional tests lazy-load via dynamic import().

import audioMap1 from "../audio.json";
import { LISTENING_TEST, TIMESTAMPS } from "../data";
import type { ListeningPart, ListeningQuestion, ListeningTest, TimestampsMap } from "../types";

export interface ListeningTestBundle {
  slug: string;
  storageKey: string;
  test: ListeningTest;
  audioMap: Record<string, string>;
  timestamps: TimestampsMap;
  allQuestions: ListeningQuestion[];
  partById: Record<string, ListeningPart>;
  questionByNum: Record<number, ListeningQuestion>;
}

export function buildListeningBundle(
  slug: string,
  test: ListeningTest,
  audioMap: Record<string, string>,
  timestamps: TimestampsMap,
): ListeningTestBundle {
  const allQuestions = test.groups.flatMap((g) => g.questions);
  return {
    slug,
    storageKey: slug === "test-1" ? "upwind-listening-test-v1" : `upwind-listening-${slug}-v1`,
    test,
    audioMap,
    timestamps,
    allQuestions,
    partById: Object.fromEntries(test.parts.map((p) => [p.id, p])),
    questionByNum: Object.fromEntries(allQuestions.map((q) => [q.number, q])),
  };
}

export const DEFAULT_LISTENING_BUNDLE: ListeningTestBundle = buildListeningBundle(
  "test-1",
  LISTENING_TEST,
  audioMap1 as Record<string, string>,
  TIMESTAMPS,
);

type LazyListeningLoader = () => Promise<{
  LISTENING_TEST: ListeningTest;
  AUDIO_MAP: Record<string, string>;
  TIMESTAMPS: TimestampsMap;
}>;

// Registered lazy tests (tools/ielts-test/new-test.mjs appends entries here automatically)
const LAZY_TESTS: Record<string, LazyListeningLoader> = {};

export function resolveListeningTestSlug(): string {
  if (typeof window === "undefined") return "test-1";
  const raw = new URLSearchParams(window.location.search).get("test")?.trim().toLowerCase();
  if (!raw || raw === "test-1") return "test-1";
  return raw in LAZY_TESTS ? raw : "test-1";
}

export function isSyncListeningSlug(slug: string): boolean {
  return slug === "test-1" || !(slug in LAZY_TESTS);
}

export async function loadListeningBundle(slug: string): Promise<ListeningTestBundle> {
  const loader = LAZY_TESTS[slug];
  if (!loader) return DEFAULT_LISTENING_BUNDLE;
  const mod = await loader();
  return buildListeningBundle(slug, mod.LISTENING_TEST, mod.AUDIO_MAP, mod.TIMESTAMPS);
}
