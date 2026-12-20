// Core TypeScript types for UpWind Full IELTS Reading Test + In-Page Teacher Review.
// Designed for zero-API static Phase 1 with clean Phase 2 AI provider hooks.

export type AvatarWho = "teacher" | "minh" | "lan";
export type AvatarMood = "smile" | "neutral" | "worried" | "surprised" | "thinking";

export type QuestionType =
  | "matching-headings"
  | "tfng"
  | "summary-completion"
  | "mcq"
  | "multi-mcq"
  | "matching-info"
  | "fill-blank"
  | "ynng"
  | "matching-features"
  | "note-completion";

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  "matching-headings": "Matching Headings",
  tfng: "True / False / Not Given",
  "summary-completion": "Summary Completion",
  mcq: "Multiple Choice",
  "multi-mcq": "Choose Multiple",
  "matching-info": "Matching Information",
  "fill-blank": "Short Answer",
  ynng: "Yes / No / Not Given",
  "matching-features": "Matching Features",
  "note-completion": "Note Completion",
};

/** A text segment inside a paragraph. Evidence spans are invisible in test mode and highlighted in review mode. */
export type PassageSegment = string | { evId: string; text: string };

export interface PassageParagraph {
  id: string;
  label?: string;
  segments: PassageSegment[];
}

export interface Passage {
  id: string;
  number: 1 | 2 | 3;
  title: string;
  subtitle?: string;
  topic: string;
  wordCount: number;
  paragraphs: PassageParagraph[];
}

export interface QuestionOption {
  value: string;
  label: string;
}

export interface ParaphrasePair {
  passage: string;
  question: string;
}

export interface WrongBranch {
  trapCode?: string;
  teacherLine: string;
}

export interface StudentQAItem {
  id: string;
  tag: string;
  q: string;
  a: string;
  mood?: AvatarMood;
}

export interface ReadingQuestion {
  number: number;
  passageId: string;
  groupId: string;
  type: QuestionType;
  prompt: string;
  options?: QuestionOption[];
  /** Accepted canonical answers (for choice/matching: single value e.g. ["iii"]; for text: accepted spellings). */
  answer: string[];
  maxWords?: number;
  multiCount?: number;
  /** Matches { evId } inside its passage paragraphs. */
  evidenceId: string;
  /** Matches paragraph.id containing the evidence span. */
  evidenceParaId: string;
  evidenceQuote: string;
  paraphraseMap: ParaphrasePair[];
  /** Primary UpWind error code from src/homework/codes.ts (e.g. T0-T7, E5, BLANK). */
  trapCode: string;
  /** Per-choice explanations: keys can be option values ("TRUE", "A", "ii", ...), "BLANK", "TYPO", "OVER_LIMIT", or "DEFAULT". */
  wrongByChoice: Record<string, WrongBranch>;
  coreExplanation: {
    locateLine: string;
    answerLine: string;
    peerWho?: "minh" | "lan";
    peerLine?: string;
  };
  studentQA: StudentQAItem[];
}

export interface QuestionGroup {
  id: string;
  passageId: string;
  rangeLabel: string;
  title: string;
  instruction: string;
  type: QuestionType;
  /** Bank of options displayed once for the group (e.g. List of Headings, List of Researchers). */
  sharedOptions?: QuestionOption[];
  /** Optional summary / notes title and lines using {{10}} style gap placeholders. */
  summaryTitle?: string;
  summaryLines?: string[];
  questions: ReadingQuestion[];
}

export interface ReadingTest {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  sourceNote: string;
  passages: Passage[];
  groups: QuestionGroup[];
}

export type AnswersMap = Record<number, string | string[] | undefined>;

export interface GradedQuestionResult {
  questionNumber: number;
  passageId: string;
  type: QuestionType;
  userAnswer: string;
  rawAnswer: string | string[] | undefined;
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

export interface DiagnosticReport {
  score: number;
  total: number;
  band: number;
  bandLabel: string;
  timeSpentSeconds: number;
  wrongNumbers: number[];
  blankNumbers: number[];
  byPassage: {
    passageId: string;
    number: 1 | 2 | 3;
    title: string;
    correct: number;
    total: number;
  }[];
  byType: {
    type: QuestionType;
    label: string;
    correct: number;
    total: number;
  }[];
  topTraps: TrapSummaryItem[];
  teacherNote: string;
  resultsByNum: Record<number, GradedQuestionResult>;
}

export interface ReviewStep {
  id: string;
  who: AvatarWho;
  mood: AvatarMood;
  say: string;
  trapCode?: string;
  focus: {
    passageEvId?: string;
    passageParaId?: string;
    questionNum: number;
    wrongOptionKey?: string;
    correctOptionKey?: string;
    laserTarget?: "question" | "evidence" | "wrong-option" | "correct-option";
    zoomTarget?: "passage" | "question" | "none";
    revealAnswer?: boolean;
  };
}

/** Phase 2 AI seam — Phase 1 runs purely client-side with pre-coded teacher logic. */
export interface ReviewAIProvider {
  id: string;
  label: string;
  isLiveAI: boolean;
  synthesizeReport(report: DiagnosticReport): Promise<string>;
  askFollowUp(params: {
    question: ReadingQuestion;
    result: GradedQuestionResult;
    userMessage: string;
  }): Promise<string>;
}

export interface PassageHighlight {
  id: string;
  paraId: string;
  text: string;
  createdAt: number;
}
