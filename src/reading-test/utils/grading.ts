// Grading, IELTS Academic band conversion, plain-language trap diagnosis, and per-choice ReviewStep choreography.
// Reuses normalize() from src/homework/grading.ts. Internal trap keys map to clear Vietnamese trap names (never shown as codes!).

import { normalize } from "../../homework/grading";
import {
  QUESTION_TYPE_LABELS,
  type AnswersMap,
  type DiagnosticReport,
  type GradedQuestionResult,
  type ReadingQuestion,
  type ReadingTest,
  type ReviewStep,
  type TrapSummaryItem,
} from "../types";

export const PLAIN_TRAPS: Record<string, { name: string; fix: string }> = {
  T0: {
    name: "Bẫy tự suy diễn (bài không nói)",
    fix: "Chỉ chọn khi tìm thấy đúng câu chứng minh trong bài; không có thì loại ngay.",
  },
  T1: {
    name: "Bẫy nhầm đoạn / lệch trọng tâm",
    fix: "Đọc kỹ câu hỏi đang hỏi gì (lý do, kết quả, mục đích…) rồi kiểm tra đúng đoạn chứa ý đó.",
  },
  T2: {
    name: "Bẫy nhầm người / nhầm đối tượng",
    fix: "Gạch tên nhân vật hoặc nhóm đối tượng cạnh từng ý để không gán nhầm.",
  },
  T3: {
    name: "Bẫy nhầm giữa 2 chi tiết đứng cạnh nhau",
    fix: "Đọc kỹ loại từ và vai trò của từng chi tiết (ví dụ: phân tử phản ứng hay enzyme, bóng râm hay thoát hơi nước).",
  },
  T4: {
    name: "Bẫy nhầm thời điểm (trước đây / hiện nay)",
    fix: "Để ý từ chuyển thời gian như “twentieth century”, “used to”, “today”, “now”.",
  },
  T5: {
    name: "Bẫy sai mức độ (tất cả / chỉ / ít / nhiều)",
    fix: "Gạch chân từ chỉ mức độ (“all”, “any”, “only”, “most”, “few”) trong câu hỏi rồi so từng chữ với bài.",
  },
  T6: {
    name: "Bẫy ngược nghĩa / đảo chiều so sánh",
    fix: "Kiểm tra chiều so sánh và đánh giá xem bài đang nói tăng hay giảm, hiếm hay phổ biến.",
  },
  T7: {
    name: "Bẫy lật ý / bỏ sót từ phủ định",
    fix: "Chú ý kỹ chữ “not”, “but”, “actually”, “however” — một từ phủ định có thể lật ngược cả câu.",
  },
  E3: {
    name: "Bẫy câu hỏi nhảy ngược đoạn",
    fix: "Nếu tìm phía dưới không thấy từ khóa, lập tức lướt ngược lên các đoạn trên.",
  },
  E5: {
    name: "Lỗi chính tả hoặc quá số từ cho phép",
    fix: "Trước khi nộp kiểm tra lại: số từ tối đa → chính tả từng chữ → chép nguyên văn từ trong bài.",
  },
  BLANK: {
    name: "Bỏ trống chưa điền đáp án",
    fix: "Đừng bao giờ để trống — luôn khoanh hoặc điền dự đoán hợp lý nhất.",
  },
};

export function plainTrapInfo(code?: string): { name: string; fix: string } {
  return PLAIN_TRAPS[code ?? "T1"] ?? PLAIN_TRAPS.T1;
}

const wordCount = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);

function editDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
  }
  return dp[a.length][b.length];
}

// Official IELTS Academic Reading raw score -> band conversion (descending).
const ACADEMIC_BANDS: [number, number][] = [
  [39, 9.0],
  [37, 8.5],
  [35, 8.0],
  [33, 7.5],
  [30, 7.0],
  [27, 6.5],
  [23, 6.0],
  [19, 5.5],
  [15, 5.0],
  [13, 4.5],
  [10, 4.0],
  [8, 3.5],
  [6, 3.0],
  [4, 2.5],
  [3, 2.0],
  [1, 1.0],
  [0, 0.0],
];

export function calculateAcademicBand(score: number): number {
  const clamped = Math.max(0, Math.min(40, Math.round(score)));
  for (const [threshold, band] of ACADEMIC_BANDS) {
    if (clamped >= threshold) return band;
  }
  return 0;
}

export function getBandLabel(band: number): string {
  if (band >= 8.5) return "Expert / Near-Native Reader";
  if (band >= 7.5) return "Very Good User";
  if (band >= 6.5) return "Competent–Good User";
  if (band >= 5.5) return "Modest–Competent User";
  if (band >= 4.5) return "Modest User";
  return "Foundation Level";
}

function isTextQuestion(q: ReadingQuestion): boolean {
  return q.type === "fill-blank" || q.type === "summary-completion" || q.type === "note-completion";
}

export function gradeQuestion(
  q: ReadingQuestion,
  raw: string | string[] | undefined,
): GradedQuestionResult {
  const expectedDisplay = q.answer[0] ?? "";
  const rawList = (Array.isArray(raw) ? raw : raw ? [raw] : []).map((x) => String(x).trim()).filter(Boolean);

  if (rawList.length === 0) {
    return {
      questionNumber: q.number,
      passageId: q.passageId,
      type: q.type,
      userAnswer: "",
      rawAnswer: raw,
      expectedDisplay,
      correct: false,
      isBlank: true,
      isTypo: false,
      isOverLimit: false,
      trapCode: "BLANK",
    };
  }

  if (q.type === "multi-mcq") {
    const want = new Set(q.answer.map(normalize));
    const got = [...new Set(rawList.map(normalize))];
    const ok = got.length === want.size && got.every((v) => want.has(v));
    return {
      questionNumber: q.number,
      passageId: q.passageId,
      type: q.type,
      userAnswer: rawList.join(", "),
      rawAnswer: raw,
      expectedDisplay: q.answer.join(", "),
      correct: ok,
      isBlank: false,
      isTypo: false,
      isOverLimit: false,
      trapCode: ok ? undefined : q.trapCode,
    };
  }

  const userStr = rawList[0];
  const normUser = normalize(userStr);
  const accepted = q.answer.map(normalize);

  if (!isTextQuestion(q)) {
    const ok = accepted.includes(normUser);
    const branch = q.wrongByChoice[userStr] ?? q.wrongByChoice[userStr.toUpperCase()];
    return {
      questionNumber: q.number,
      passageId: q.passageId,
      type: q.type,
      userAnswer: userStr,
      rawAnswer: raw,
      expectedDisplay,
      correct: ok,
      isBlank: false,
      isTypo: false,
      isOverLimit: false,
      trapCode: ok ? undefined : (branch?.trapCode ?? q.trapCode),
    };
  }

  // Text / gap-fill / short-answer checking with word-limit & near-miss typo detection.
  if (q.maxWords && wordCount(normUser) > q.maxWords && !accepted.includes(normUser)) {
    return {
      questionNumber: q.number,
      passageId: q.passageId,
      type: q.type,
      userAnswer: userStr,
      rawAnswer: raw,
      expectedDisplay,
      correct: false,
      isBlank: false,
      isTypo: false,
      isOverLimit: true,
      trapCode: "E5",
      hint: `Quá số từ cho phép (tối đa ${q.maxWords} từ)`,
    };
  }

  if (accepted.includes(normUser)) {
    return {
      questionNumber: q.number,
      passageId: q.passageId,
      type: q.type,
      userAnswer: userStr,
      rawAnswer: raw,
      expectedDisplay,
      correct: true,
      isBlank: false,
      isTypo: false,
      isOverLimit: false,
    };
  }

  const isTypo = accepted.some(
    (a) => a.length >= 4 && editDistance(a, normUser) <= (a.length >= 8 ? 2 : 1),
  );
  return {
    questionNumber: q.number,
    passageId: q.passageId,
    type: q.type,
    userAnswer: userStr,
    rawAnswer: raw,
    expectedDisplay,
    correct: false,
    isBlank: false,
    isTypo,
    isOverLimit: false,
    trapCode: isTypo ? "E5" : (q.wrongByChoice.DEFAULT?.trapCode ?? q.trapCode),
    hint: isTypo ? "Gần đúng — kiểm tra lại chính tả" : undefined,
  };
}

export function buildDiagnosticReport(
  test: ReadingTest,
  answers: AnswersMap,
  timeSpentSeconds: number,
): DiagnosticReport {
  const allQuestions = test.groups.flatMap((g) => g.questions);
  const resultsByNum: Record<number, GradedQuestionResult> = {};
  const wrongNumbers: number[] = [];
  const blankNumbers: number[] = [];
  const trapBuckets = new Map<string, number[]>();

  let score = 0;

  for (const q of allQuestions) {
    const res = gradeQuestion(q, answers[q.number]);
    resultsByNum[q.number] = res;
    if (res.correct) {
      score += 1;
    } else {
      wrongNumbers.push(q.number);
      if (res.isBlank) blankNumbers.push(q.number);
      const code = res.trapCode ?? q.trapCode ?? "T1";
      const list = trapBuckets.get(code) ?? [];
      list.push(q.number);
      trapBuckets.set(code, list);
    }
  }

  const byPassage = test.passages.map((p) => {
    const qs = allQuestions.filter((q) => q.passageId === p.id);
    const correct = qs.filter((q) => resultsByNum[q.number]?.correct).length;
    return {
      passageId: p.id,
      number: p.number,
      title: p.title,
      correct,
      total: qs.length,
    };
  });

  const typeOrder = [...new Set(allQuestions.map((q) => q.type))];
  const byType = typeOrder.map((type) => {
    const qs = allQuestions.filter((q) => q.type === type);
    const correct = qs.filter((q) => resultsByNum[q.number]?.correct).length;
    return {
      type,
      label: QUESTION_TYPE_LABELS[type],
      correct,
      total: qs.length,
    };
  });

  const topTraps: TrapSummaryItem[] = [...trapBuckets.entries()]
    .map(([code, nums]) => {
      const info = plainTrapInfo(code);
      return {
        code,
        name: info.name,
        fix: info.fix,
        count: nums.length,
        questionNumbers: nums,
      };
    })
    .sort((a, b) => b.count - a.count);

  const band = calculateAcademicBand(score);
  const teacherNote = buildPreCodedTeacherNote(score, band, topTraps, blankNumbers.length);

  return {
    score,
    total: allQuestions.length,
    band,
    bandLabel: getBandLabel(band),
    timeSpentSeconds,
    wrongNumbers,
    blankNumbers,
    byPassage,
    byType,
    topTraps,
    teacherNote,
    resultsByNum,
  };
}

function buildPreCodedTeacherNote(
  score: number,
  band: number,
  topTraps: TrapSummaryItem[],
  blankCount: number,
): string {
  if (score >= 37) {
    return `Rất xuất sắc (${score}/40, Band ${band.toFixed(1)})! Bạn đọc nhanh và cực kỳ tỉnh trước bẫy. Hãy bấm xem nhanh ${40 - score} câu còn lại để giữ phong độ tối đa.`;
  }
  const top = topTraps[0];
  const second = topTraps[1];
  const blankPart =
    blankCount > 0 ? ` Ngoài ra có ${blankCount} câu bị bỏ trống — nhớ đừng bao giờ để trắng ô đáp án!` : "";
  if (top && second) {
    return `Bạn đạt ${score}/40 (Band ${band.toFixed(1)}). Hai lỗi lặp lại nhiều nhất là “${top.name}” (${top.count} câu) và “${second.name}” (${second.count} câu). Vào lớp chữa ngay để cô chỉ thẳng từng bẫy ngay trên đề nhé!${blankPart}`;
  }
  if (top) {
    return `Bạn đạt ${score}/40 (Band ${band.toFixed(1)}). Điểm cần gỡ nhanh nhất là “${top.name}” (${top.count} câu).${blankPart}`;
  }
  return `Bạn đạt ${score}/40 (Band ${band.toFixed(1)}). Bấm vào lớp chữa để xem phân tích chi tiết từng câu.`;
}

/**
 * Dynamically builds the OpenMAIC-style in-page spotlight/laser/zoom review steps
 * for a single question, customized to the student's exact submitted answer.
 */
export function buildQuestionReviewSteps(
  q: ReadingQuestion,
  result: GradedQuestionResult,
): ReviewStep[] {
  const steps: ReviewStep[] = [];
  const correctKey = isTextQuestion(q) ? undefined : q.answer[0];
  const wrongKey =
    !result.correct && !result.isBlank && !isTextQuestion(q) ? result.userAnswer : undefined;

  if (result.correct) {
    steps.push({
      id: `q${q.number}-correct`,
      who: "teacher",
      mood: "smile",
      say: `Chính xác! Câu ${q.number} rất chắc tay. ${q.coreExplanation.locateLine}`,
      focus: {
        passageEvId: q.evidenceId,
        passageParaId: q.evidenceParaId,
        questionNum: q.number,
        correctOptionKey: correctKey,
        laserTarget: "correct-option",
        zoomTarget: "question",
        revealAnswer: true,
      },
    });
    steps.push({
      id: `q${q.number}-answer`,
      who: "teacher",
      mood: "smile",
      say: q.coreExplanation.answerLine,
      focus: {
        passageEvId: q.evidenceId,
        passageParaId: q.evidenceParaId,
        questionNum: q.number,
        correctOptionKey: correctKey,
        laserTarget: "evidence",
        zoomTarget: "passage",
        revealAnswer: true,
      },
    });
  } else {
    // Step 1: Address the student's EXACT wrong choice / blank / typo / over-limit.
    let openingSay = "";
    let stepTrap = result.trapCode ?? q.trapCode;
    let branchKey = "DEFAULT";

    if (result.isBlank) {
      const b = q.wrongByChoice.BLANK;
      openingSay = b?.teacherLine ?? `Bạn bỏ trống câu ${q.number}. Trong phòng thi, luôn khoanh hoặc điền một dự đoán tốt nhất nhé!`;
      stepTrap = "BLANK";
      branchKey = "BLANK";
    } else if (result.isOverLimit) {
      const b = q.wrongByChoice.OVER_LIMIT;
      openingSay =
        b?.teacherLine ??
        `Bạn gõ “${result.userAnswer}” — vượt quá giới hạn ${q.maxWords ?? 1} từ! Đáp án ngắn gọn hơn là đúng.`;
      stepTrap = "E5";
      branchKey = "OVER_LIMIT";
    } else if (result.isTypo) {
      const b = q.wrongByChoice.TYPO;
      openingSay =
        b?.teacherLine ??
        `Gần đúng rồi! Bạn gõ “${result.userAnswer}” bị lệch chính tả so với từ trong bài.`;
      stepTrap = "E5";
      branchKey = "TYPO";
    } else {
      const exactKey = q.wrongByChoice[result.userAnswer]
        ? result.userAnswer
        : q.wrongByChoice[result.userAnswer.toUpperCase()]
          ? result.userAnswer.toUpperCase()
          : undefined;
      const exactBranch = exactKey ? q.wrongByChoice[exactKey] : undefined;
      const fallback = q.wrongByChoice.DEFAULT;
      openingSay =
        exactBranch?.teacherLine ??
        fallback?.teacherLine ??
        `Bạn chọn “${result.userAnswer}” — chưa khớp với dẫn chứng trong bài. Cùng cô soi lại đoạn chứa đáp án nhé!`;
      stepTrap = exactBranch?.trapCode ?? fallback?.trapCode ?? q.trapCode;
      branchKey = exactKey ?? "DEFAULT";
    }

    const safeBranchKey = branchKey.replace(/[^A-Za-z0-9_-]/g, "_");
    steps.push({
      id: `q${q.number}-wrong-${safeBranchKey}`,
      who: "teacher",
      mood: "worried",
      say: openingSay,
      trapCode: stepTrap,
      focus: {
        questionNum: q.number,
        wrongOptionKey: wrongKey,
        laserTarget: wrongKey ? "wrong-option" : "question",
        zoomTarget: "question",
        revealAnswer: false,
      },
    });

    // Step 2: Laser sweeps to the exact evidence sentence in the left passage & gently zooms it.
    steps.push({
      id: `q${q.number}-locate`,
      who: "teacher",
      mood: "neutral",
      say: q.coreExplanation.locateLine,
      focus: {
        passageEvId: q.evidenceId,
        passageParaId: q.evidenceParaId,
        questionNum: q.number,
        wrongOptionKey: wrongKey,
        laserTarget: "evidence",
        zoomTarget: "passage",
        revealAnswer: false,
      },
    });

    // Step 3: Reveal the correct answer in green + core reasoning.
    steps.push({
      id: `q${q.number}-answer`,
      who: "teacher",
      mood: "smile",
      say: q.coreExplanation.answerLine,
      focus: {
        passageEvId: q.evidenceId,
        passageParaId: q.evidenceParaId,
        questionNum: q.number,
        wrongOptionKey: wrongKey,
        correctOptionKey: correctKey,
        laserTarget: correctKey ? "correct-option" : "question",
        zoomTarget: "none",
        revealAnswer: true,
      },
    });
  }

  // Optional Step 4: Quick classmate takeaway (Minh or Lan) to make the review lively & memorable.
  if (q.coreExplanation.peerWho && q.coreExplanation.peerLine) {
    steps.push({
      id: `q${q.number}-peer`,
      who: q.coreExplanation.peerWho,
      mood: "surprised",
      say: q.coreExplanation.peerLine,
      focus: {
        passageEvId: q.evidenceId,
        passageParaId: q.evidenceParaId,
        questionNum: q.number,
        wrongOptionKey: wrongKey,
        correctOptionKey: correctKey,
        laserTarget: "evidence",
        zoomTarget: "none",
        revealAnswer: true,
      },
    });
  }

  return steps;
}

/**
 * Generates a realistic Band 6.0 (26/40) sample submission with deliberate traps
 * across all passages so anyone can immediately preview Grading + In-Page Teacher Review.
 */
export function generateDemoAnswers(test: ReadingTest): AnswersMap {
  const answers: AnswersMap = {};
  for (const g of test.groups) {
    for (const q of g.questions) {
      answers[q.number] = q.answer[0];
    }
  }
  // Deliberate realistic mistakes across all 3 passages (14 wrong -> 26/40 = Band 6.0)
  answers[2] = "vi"; // T6: mistook "wastes energy" (ordinary bulb) for high cost
  answers[4] = "ii"; // T6: confused hunting with defence
  answers[7] = "TRUE"; // T5: missed "only" vs "any"
  answers[8] = "TRUE"; // T0: assumed anglerfish lure is brightest
  answers[10] = "luciferase"; // T3: swapped molecule & enzyme
  answers[13] = ""; // BLANK: missed backtracking to paragraph A
  answers[14] = "A"; // T4: confused modern benefit with 20th century
  answers[16] = "C"; // T2: confused residents' mental health with hospital patients
  answers[24] = "microscopic particles of pollution"; // E5: over 3-word limit!
  answers[28] = "YES"; // T5: missed "Few scientists now"
  answers[31] = "NO"; // T7: missed "not" in "not merely academic"
  answers[32] = "C"; // T2: saw "grammar template" in Tomasello's paragraph
  answers[38] = "grammer"; // E5: classic spelling typo!
  answers[40] = "enviroment"; // E5: classic missing "n" typo!
  // -> Actually 14 wrong -> 26/40 (Band 6.0) — great spread of every trap code!
  return answers;
}

export function formatTimeMMSS(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
}
