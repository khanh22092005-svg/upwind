// Shared types for UpWind Full IELTS Listening Test (4 Parts, 40 Questions) + Transcript Replay Review.

import type { AvatarMood, AvatarWho } from "../reading-test/types";

export type { AvatarMood, AvatarWho };

export interface ExamSpeaker {
  id: string;
  name: string;
  role: string;
  /** Primary edge-tts neural voice (e.g. en-GB-LibbyNeural). */
  voice: string;
  /** Local macOS `say` fallback voice (e.g. Daniel, Karen, Samantha). */
  fallbackSayVoice: string;
  color: string;
}

export type TranscriptSegment =
  | string
  | { evId: string; text: string; trapNote?: string };

export interface TranscriptTurn {
  id: string;
  speakerId: string;
  segments: TranscriptSegment[];
}

export interface ListeningPart {
  id: string;
  number: 1 | 2 | 3 | 4;
  title: string;
  context: string;
  accentLabel: string;
  audioUrl: string;
  speakers: ExamSpeaker[];
  turns: TranscriptTurn[];
}

export type ListeningQuestionType =
  | "form-completion"
  | "mcq"
  | "matching"
  | "note-completion";

export const LISTENING_TYPE_LABELS: Record<ListeningQuestionType, string> = {
  "form-completion": "Form Completion",
  mcq: "Multiple Choice",
  matching: "Matching",
  "note-completion": "Note Completion",
};

export interface QuestionOption {
  value: string;
  label: string;
}

export interface ParaphrasePair {
  transcript: string;
  question: string;
}

export interface WrongBranch {
  /** Internal grouping key only — never shown directly to students! */
  trapCode?: string;
  teacherLine: string;
}

export interface StudentQAItem {
  id: string;
  tag: string;
  q: string;
  a: string;
}

export interface ListeningQuestion {
  number: number;
  partId: string;
  groupId: string;
  type: ListeningQuestionType;
  prompt: string;
  options?: QuestionOption[];
  /** Accepted canonical answers (for choice/matching: single value e.g. ["B"]; for text: accepted spellings). */
  answer: string[];
  maxWords?: number;
  /** Matches { evId } inside the part's transcript turns. */
  evidenceId: string;
  evidenceTurnId: string;
  /** Start/end turn IDs for the exam audio replay clip (includes distractor + answer!). */
  clipStartTurnId: string;
  clipEndTurnId: string;
  evidenceQuote: string;
  paraphraseMap: ParaphrasePair[];
  /** Internal grouping key only — mapped to plain Vietnamese in grading.ts. */
  trapCode: string;
  wrongByChoice: Record<string, WrongBranch>;
  coreExplanation: {
    locateLine: string;
    answerLine: string;
    peerWho?: "minh" | "lan";
    peerLine?: string;
  };
  studentQA: StudentQAItem[];
}

export interface ListeningGroup {
  id: string;
  partId: string;
  rangeLabel: string;
  title: string;
  instruction: string;
  type: ListeningQuestionType;
  sharedOptions?: QuestionOption[];
  notesTitle?: string;
  /** Lines using {{1}} gap placeholders for form/note completion. */
  notesLines?: string[];
  questions: ListeningQuestion[];
}

export interface ListeningTest {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  soundCheckAudioUrl: string;
  sourceNote: string;
  parts: ListeningPart[];
  groups: ListeningGroup[];
}

export interface TimestampEntry {
  start: number;
  end: number;
}

export type TimestampsMap = Record<string, TimestampEntry>;

export type AnswersMap = Record<number, string | undefined>;

export interface GradedListeningResult {
  questionNumber: number;
  partId: string;
  type: ListeningQuestionType;
  userAnswer: string;
  expectedDisplay: string;
  correct: boolean;
  isBlank: boolean;
  isTypo: boolean;
  isOverLimit: boolean;
  trapCode?: string;
  hint?: string;
}

export interface TrapSummaryItem {
  code: string;
  name: string;
  fix: string;
  count: number;
  questionNumbers: number[];
}

export interface ListeningDiagnosticReport {
  score: number;
  total: number;
  band: number;
  bandLabel: string;
  timeSpentSeconds: number;
  wrongNumbers: number[];
  blankNumbers: number[];
  byPart: {
    partId: string;
    number: 1 | 2 | 3 | 4;
    title: string;
    correct: number;
    total: number;
  }[];
  byType: {
    type: ListeningQuestionType;
    label: string;
    correct: number;
    total: number;
  }[];
  topTraps: TrapSummaryItem[];
  teacherNote: string;
  resultsByNum: Record<number, GradedListeningResult>;
}

export interface ListeningReviewStep {
  id: string;
  who: AvatarWho;
  mood: AvatarMood;
  say: string;
  trapCode?: string;
  /** When set, provides the exact English exam clip for manual replay; auto-plays unless autoPlayClip is false. */
  audioClip?: {
    partId: string;
    audioUrl: string;
    start: number;
    end: number;
    label: string;
  };
  autoPlayClip?: boolean;
  focus: {
    transcriptEvId?: string;
    transcriptTurnId?: string;
    questionNum: number;
    wrongOptionKey?: string;
    correctOptionKey?: string;
    laserTarget?: "question" | "evidence" | "wrong-option" | "correct-option";
    zoomTarget?: "transcript" | "question" | "none";
    revealAnswer?: boolean;
  };
}
