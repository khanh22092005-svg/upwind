// Grading, official IELTS Listening band conversion, plain-Vietnamese trap labels (ZERO raw codes!),
// and Transcript-Replay ReviewStep choreography.

import { normalize } from "../../homework/grading";
import { PART_BY_ID } from "../data";
import {
  LISTENING_TYPE_LABELS,
  type AnswersMap,
  type GradedListeningResult,
  type ListeningDiagnosticReport,
  type ListeningQuestion,
  type ListeningReviewStep,
  type ListeningTest,
  type TimestampsMap,
  type TrapSummaryItem,
} from "../types";
import { formatTimeMMSS } from "./audioPlayer";

export const PLAIN_LISTENING_TRAPS: Record<string, { name: string; fix: string }> = {
  T0: {
    name: "Bẫy tự suy đoán (bài nghe không nói)",
    fix: "Chỉ chọn ý nghe được bằng chứng rõ ràng trong audio, không tự đoán theo thói quen.",
  },
  T1: {
    name: "Bẫy nghe lướt bị lệch ý",
    fix: "Gạch từ khóa câu hỏi trước khi băng chạy và bám đúng thứ tự từng câu.",
  },
  T2: {
    name: "Bẫy nhầm người nói / nhầm đối tượng",
    fix: "Khi nghe đối thoại 2–3 người, ghi tên viết tắt bên cạnh ý của từng người.",
  },
  T3: {
    name: "Bẫy nhầm giữa 2 số / tên / đồ vật sát nhau",
    fix: "Ghi cả cặp thông tin (ví dụ: đồ cho mượn vs đồ tự mang; số 17 vs 70) để khỏi chọn nhầm.",
  },
  T4: {
    name: "Bẫy nhầm thông tin cũ với hiện tại",
    fix: "Cảnh giác sau “used to be”, “normally”, “last year” — chờ chữ “but now / this time” mới chốt.",
  },
  T5: {
    name: "Bẫy sai mức độ (chỉ / tất cả / ít)",
    fix: "Chú ý kỹ từ nhấn mạnh như “only”, “all”, “few”, “most” ngay trước khi chốt đáp án.",
  },
  T6: {
    name: "Bẫy trái với suy nghĩ thông thường",
    fix: "Part 3 rất hay đảo ngược dự đoán phổ biến (“Everyone expects… Actually…”).",
  },
  T7: {
    name: "Bẫy đổi ý ở cuối câu / bỏ sót từ phủ định",
    fix: "Luôn chờ hết câu sau “sorry, no / wait / actually / wasn't / rather than” rồi mới ghi đáp án.",
  },
  E5: {
    name: "Lỗi chính tả, số nhiều (-s) hoặc quá số từ",
    fix: "Kiểm tra lại trước khi nộp: giới hạn số từ → chính tả → đuôi -s (sau fewer / động từ không chia).",
  },
  BLANK: {
    name: "Bỏ trống chưa điền đáp án",
    fix: "Đừng bao giờ để trống — luôn điền dự đoán gần nhất với âm bạn nghe được.",
  },
};

export function plainListeningTrap(code?: string): { name: string; fix: string } {
  return PLAIN_LISTENING_TRAPS[code ?? "T1"] ?? PLAIN_LISTENING_TRAPS.T1;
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

// Official IELTS Listening raw score -> band conversion
const LISTENING_BANDS: [number, number][] = [
  [39, 9.0],
  [37, 8.5],
  [35, 8.0],
  [32, 7.5],
  [30, 7.0],
  [26, 6.5],
  [23, 6.0],
  [18, 5.5],
  [16, 5.0],
  [13, 4.5],
  [10, 4.0],
  [8, 3.5],
  [6, 3.0],
  [4, 2.5],
  [2, 2.0],
  [1, 1.0],
  [0, 0.0],
];

export function calculateListeningBand(score: number): number {
  const clamped = Math.max(0, Math.min(40, Math.round(score)));
  for (const [threshold, band] of LISTENING_BANDS) {
    if (clamped >= threshold) return band;
  }
  return 0;
}

export function getListeningBandLabel(band: number): string {
  if (band >= 8.5) return "Expert / Near-Native Listener";
  if (band >= 7.5) return "Very Good User";
  if (band >= 6.5) return "Competent–Good User";
  if (band >= 5.5) return "Modest–Competent User";
  if (band >= 4.5) return "Modest User";
  return "Foundation Level";
}

function isTextQ(q: ListeningQuestion): boolean {
  return q.type === "form-completion" || q.type === "note-completion";
}

export function gradeListeningQuestion(
  q: ListeningQuestion,
  raw: string | undefined,
): GradedListeningResult {
  const expectedDisplay = q.answer[0] ?? "";
  const userStr = (raw ?? "").trim();

  if (!userStr) {
    return {
      questionNumber: q.number,
      partId: q.partId,
      type: q.type,
      userAnswer: "",
      expectedDisplay,
      correct: false,
      isBlank: true,
      isTypo: false,
      isOverLimit: false,
      trapCode: "BLANK",
    };
  }

  const normUser = normalize(userStr);
  const accepted = q.answer.map(normalize);

  if (!isTextQ(q)) {
    const ok = accepted.includes(normUser);
    const branch = q.wrongByChoice[userStr] ?? q.wrongByChoice[userStr.toUpperCase()];
    return {
      questionNumber: q.number,
      partId: q.partId,
      type: q.type,
      userAnswer: userStr,
      expectedDisplay,
      correct: ok,
      isBlank: false,
      isTypo: false,
      isOverLimit: false,
      trapCode: ok ? undefined : (branch?.trapCode ?? q.trapCode),
    };
  }

  // Phone-number flexible match (ignore spaces/hyphens)
  if (q.number === 2) {
    const digitsUser = userStr.replace(/[\s-]/g, "");
    const digitsOk = q.answer.some((a) => a.replace(/[\s-]/g, "") === digitsUser);
    return {
      questionNumber: q.number,
      partId: q.partId,
      type: q.type,
      userAnswer: userStr,
      expectedDisplay,
      correct: digitsOk,
      isBlank: false,
      isTypo: false,
      isOverLimit: false,
      trapCode: digitsOk ? undefined : q.trapCode,
    };
  }

  if (q.maxWords && wordCount(normUser) > q.maxWords && !accepted.includes(normUser)) {
    return {
      questionNumber: q.number,
      partId: q.partId,
      type: q.type,
      userAnswer: userStr,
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
      partId: q.partId,
      type: q.type,
      userAnswer: userStr,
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
    partId: q.partId,
    type: q.type,
    userAnswer: userStr,
    expectedDisplay,
    correct: false,
    isBlank: false,
    isTypo,
    isOverLimit: false,
    trapCode: isTypo ? "E5" : (q.wrongByChoice.DEFAULT?.trapCode ?? q.trapCode),
    hint: isTypo ? "Gần đúng — kiểm tra lại chính tả hoặc đuôi -s" : undefined,
  };
}

export function buildListeningDiagnosticReport(
  test: ListeningTest,
  answers: AnswersMap,
  timeSpentSeconds: number,
): ListeningDiagnosticReport {
  const allQs = test.groups.flatMap((g) => g.questions);
  const resultsByNum: Record<number, GradedListeningResult> = {};
  const wrongNumbers: number[] = [];
  const blankNumbers: number[] = [];
  const trapBuckets = new Map<string, number[]>();

  let score = 0;
  for (const q of allQs) {
    const res = gradeListeningQuestion(q, answers[q.number]);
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

  const byPart = test.parts.map((p) => {
    const qs = allQs.filter((q) => q.partId === p.id);
    const correct = qs.filter((q) => resultsByNum[q.number]?.correct).length;
    return { partId: p.id, number: p.number, title: p.title, correct, total: qs.length };
  });

  const typeOrder = [...new Set(allQs.map((q) => q.type))];
  const byType = typeOrder.map((type) => {
    const qs = allQs.filter((q) => q.type === type);
    const correct = qs.filter((q) => resultsByNum[q.number]?.correct).length;
    return { type, label: LISTENING_TYPE_LABELS[type], correct, total: qs.length };
  });

  const topTraps: TrapSummaryItem[] = [...trapBuckets.entries()]
    .map(([code, nums]) => {
      const info = plainListeningTrap(code);
      return {
        code,
        name: info.name,
        fix: info.fix,
        count: nums.length,
        questionNumbers: nums,
      };
    })
    .sort((a, b) => b.count - a.count);

  const band = calculateListeningBand(score);
  const top = topTraps[0];
  const second = topTraps[1];
  const teacherNote =
    score >= 37
      ? `Quá đỉnh (${score}/40, Band ${band.toFixed(1)})! Tai nghe cực nhạy — xem nhanh lại ${40 - score} câu còn lại nhé.`
      : top && second
        ? `Bạn đạt ${score}/40 (Band ${band.toFixed(1)}). Hai bẫy lặp lại nhiều nhất là “${top.name}” (${top.count} câu) và “${second.name}” (${second.count} câu). Bấm vào chữa bài để nghe lại đúng đoạn băng và so thẳng với Transcript!`
        : `Bạn đạt ${score}/40 (Band ${band.toFixed(1)}). Vào lớp chữa để nghe lại từng đoạn băng quanh đáp án nhé!`;

  return {
    score,
    total: allQs.length,
    band,
    bandLabel: getListeningBandLabel(band),
    timeSpentSeconds,
    wrongNumbers,
    blankNumbers,
    byPart,
    byType,
    topTraps,
    teacherNote,
    resultsByNum,
  };
}

/**
 * Builds the Listening review choreography for a question:
 *   Step 1: Teacher points at student's wrong pick / blank / typo
 *   Step 2: Automatically REPLAYS the real English exam audio clip while spotlighting the Transcript!
 *   Step 3: Teacher highlights the correct answer in green + summarizes the clue
 *   Step 4 (optional): Minh or Lan takeaway reaction
 */
export function buildListeningReviewSteps(
  q: ListeningQuestion,
  result: GradedListeningResult,
  timestamps: TimestampsMap,
): ListeningReviewStep[] {
  const steps: ListeningReviewStep[] = [];
  const correctKey = isTextQ(q) ? undefined : q.answer[0];
  const wrongKey =
    !result.correct && !result.isBlank && !isTextQ(q) ? result.userAnswer : undefined;

  const part = PART_BY_ID[q.partId];
  const clipTs = timestamps[`q${q.number}`] ?? timestamps[q.evidenceTurnId];
  const audioClip =
    part && clipTs
      ? {
          partId: q.partId,
          audioUrl: part.audioUrl,
          start: clipTs.start,
          end: clipTs.end,
          label: `${formatTimeMMSS(clipTs.start)} – ${formatTimeMMSS(clipTs.end)}`,
        }
      : undefined;

  if (result.correct) {
    steps.push({
      id: `l${q.number}-correct`,
      who: "teacher",
      mood: "smile",
      say: `Chính xác! Bạn nghe chuẩn câu ${q.number}. ${q.coreExplanation.locateLine}`,
      audioClip,
      autoPlayClip: false,
      focus: {
        transcriptEvId: q.evidenceId,
        transcriptTurnId: q.evidenceTurnId,
        questionNum: q.number,
        correctOptionKey: correctKey,
        laserTarget: "evidence",
        zoomTarget: "transcript",
        revealAnswer: true,
      },
    });
    steps.push({
      id: `l${q.number}-answer`,
      who: "teacher",
      mood: "smile",
      say: q.coreExplanation.answerLine,
      focus: {
        transcriptEvId: q.evidenceId,
        transcriptTurnId: q.evidenceTurnId,
        questionNum: q.number,
        correctOptionKey: correctKey,
        laserTarget: correctKey ? "correct-option" : "question",
        zoomTarget: "none",
        revealAnswer: true,
      },
    });
  } else {
    let openingSay = "";
    let stepTrap = result.trapCode ?? q.trapCode;
    let branchKey = "DEFAULT";

    if (result.isBlank) {
      openingSay =
        q.wrongByChoice.BLANK?.teacherLine ??
        `Bạn bỏ trống câu ${q.number}. Luôn điền một dự đoán gần nhất với âm bạn nghe được nhé!`;
      stepTrap = "BLANK";
      branchKey = "BLANK";
    } else if (result.isOverLimit) {
      openingSay =
        q.wrongByChoice.OVER_LIMIT?.teacherLine ??
        `Bạn gõ “${result.userAnswer}” — quá giới hạn ${q.maxWords ?? 2} từ!`;
      stepTrap = "E5";
      branchKey = "OVER_LIMIT";
    } else if (result.isTypo) {
      openingSay =
        q.wrongByChoice.TYPO?.teacherLine ??
        `Gần đúng rồi! Kiểm tra lại chính tả hoặc đuôi số nhiều của “${result.expectedDisplay}”.`;
      stepTrap = "E5";
      branchKey = "TYPO";
    } else {
      const exactKey = q.wrongByChoice[result.userAnswer]
        ? result.userAnswer
        : q.wrongByChoice[result.userAnswer.toUpperCase()]
          ? result.userAnswer.toUpperCase()
          : undefined;
      const branch = exactKey ? q.wrongByChoice[exactKey] : undefined;
      openingSay =
        branch?.teacherLine ??
        q.wrongByChoice.DEFAULT?.teacherLine ??
        `Bạn chọn “${result.userAnswer}” — chưa đúng với thông tin trong băng. Cùng cô nghe lại đoạn đó nhé!`;
      stepTrap = branch?.trapCode ?? q.wrongByChoice.DEFAULT?.trapCode ?? q.trapCode;
      branchKey = exactKey ?? "DEFAULT";
    }

    const safeKey = branchKey.replace(/[^A-Za-z0-9_-]/g, "_");
    steps.push({
      id: `l${q.number}-wrong-${safeKey}`,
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

    // Step 2: AUTO-REPLAY real English exam audio clip while spotlighting & zooming Transcript!
    steps.push({
      id: `l${q.number}-locate`,
      who: "teacher",
      mood: "neutral",
      say: audioClip
        ? `Nghe lại đoạn băng gốc (${audioClip.label}) và soi đúng dòng sáng màu vàng bên trái nhé!`
        : q.coreExplanation.locateLine,
      audioClip,
      autoPlayClip: true,
      focus: {
        transcriptEvId: q.evidenceId,
        transcriptTurnId: q.evidenceTurnId,
        questionNum: q.number,
        wrongOptionKey: wrongKey,
        laserTarget: "evidence",
        zoomTarget: "transcript",
        revealAnswer: false,
      },
    });

    // Step 3: Reveal correct answer
    steps.push({
      id: `l${q.number}-answer`,
      who: "teacher",
      mood: "smile",
      say: q.coreExplanation.answerLine,
      focus: {
        transcriptEvId: q.evidenceId,
        transcriptTurnId: q.evidenceTurnId,
        questionNum: q.number,
        wrongOptionKey: wrongKey,
        correctOptionKey: correctKey,
        laserTarget: correctKey ? "correct-option" : "question",
        zoomTarget: "none",
        revealAnswer: true,
      },
    });
  }

  if (q.coreExplanation.peerWho && q.coreExplanation.peerLine) {
    steps.push({
      id: `l${q.number}-peer`,
      who: q.coreExplanation.peerWho,
      mood: "surprised",
      say: q.coreExplanation.peerLine,
      focus: {
        transcriptEvId: q.evidenceId,
        transcriptTurnId: q.evidenceTurnId,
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

/** Realistic 26/40 (Band 6.5) demo submission across all 4 parts for instant 1-click testing! */
export function generateListeningDemoAnswers(test: ListeningTest): AnswersMap {
  const answers: AnswersMap = {};
  for (const g of test.groups) {
    for (const q of g.questions) {
      answers[q.number] = q.answer[0];
    }
  }
  answers[2] = "07482 910"; // self-corrected old work number
  answers[4] = "cycling"; // last year's activity
  answers[6] = "Tuesday"; // changed day
  answers[8] = "45"; // old price
  answers[11] = "A"; // rejected rumour before "but"
  answers[14] = "A"; // missed "aren't included"
  answers[15] = "B"; // original plan instead of moved forward
  answers[18] = "A"; // closed vs moved temporarily
  answers[22] = "A"; // Maya's original idea
  answers[23] = "A"; // tourist beach assumption
  answers[29] = "B"; // appendix vs delete completely
  answers[32] = "17"; // seventeen vs seventy
  answers[36] = "pesticide"; // missing plural -s!
  answers[40] = ""; // BLANK
  return answers;
}
