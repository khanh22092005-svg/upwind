// UpWind Full IELTS Academic Reading Mock Test + In-Page Spotlight/Laser/Zoom Review Classroom.
// Flow: 'start' -> 'test' -> 'summary' -> 'review'

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeftIcon,
  BookOpenIcon,
  ClockIcon,
  FileTextIcon,
  UserIcon,
  ZapIcon,
} from "../ielts-test/shared/Icons";
import { trackEvent, trackPageView } from "../ielts-test/shared/analytics";
import { StudentLoginModal } from "../ielts-test/shared/StudentLoginModal";
import {
  loadStudent,
  logoutStudent,
  submitMockAttempt,
  type MockStudent,
} from "../ielts-test/shared/studentAuth";
import { AnimatedAvatar } from "./components/AnimatedAvatar";
import { BottomPalette } from "./components/BottomPalette";
import { DiagnosticSummary } from "./components/DiagnosticSummary";
import { PageStageOverlay } from "./components/PageStageOverlay";
import { PassagePane } from "./components/PassagePane";
import { QuestionPane } from "./components/QuestionPane";
import { TeacherReviewDock } from "./components/TeacherReviewDock";
import {
  DEFAULT_READING_BUNDLE,
  isSyncReadingSlug,
  loadReadingBundle,
  resolveReadingTestSlug,
  type ReadingTestBundle,
} from "./tests/registry";
import type { AnswersMap, DiagnosticReport, PassageHighlight } from "./types";
import {
  buildDiagnosticReport,
  buildQuestionReviewSteps,
  formatTimeMMSS,
  generateDemoAnswers,
} from "./utils/grading";
import { playSpokenLine, setReadingAudioMap, stopAllSpeech } from "./utils/speech";

type Mode = "start" | "test" | "summary" | "review";

interface PersistedState {
  answers: AnswersMap;
  flagged: number[];
  highlights: PassageHighlight[];
  secondsLeft: number;
  submittedAt?: number;
  lastBand?: number;
  lastScore?: number;
  lastMode?: "test" | "summary" | "review";
}

function loadSaved(storageKey: string, defaultSeconds: number): PersistedState | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      answers: parsed.answers ?? {},
      flagged: Array.isArray(parsed.flagged) ? parsed.flagged : [],
      highlights: Array.isArray(parsed.highlights) ? parsed.highlights : [],
      secondsLeft: typeof parsed.secondsLeft === "number" ? parsed.secondsLeft : defaultSeconds,
      submittedAt: parsed.submittedAt,
      lastBand: parsed.lastBand,
      lastScore: parsed.lastScore,
      lastMode: parsed.lastMode,
    };
  } catch {
    return null;
  }
}

function saveState(storageKey: string, state: PersistedState) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="UpWind">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#004b9b" strokeWidth="3.5" />
      <path d="M50 24 L50 60 L24 60 Z" fill="#004b9b" />
      <line x1="50" y1="20" x2="50" y2="70" stroke="#004b9b" strokeWidth="4" strokeLinecap="round" />
      <path d="M28 70 Q50 78 72 70" fill="none" stroke="#004b9b" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 78 Q50 86 76 78" fill="none" stroke="#6ac5e8" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export default function App() {
  const slug = useMemo(() => resolveReadingTestSlug(), []);
  const [bundle, setBundle] = useState<ReadingTestBundle | null>(() =>
    isSyncReadingSlug(slug) ? DEFAULT_READING_BUNDLE : null,
  );

  useEffect(() => {
    if (isSyncReadingSlug(slug)) {
      setReadingAudioMap(DEFAULT_READING_BUNDLE.audioMap);
      setBundle(DEFAULT_READING_BUNDLE);
      return;
    }
    let alive = true;
    void loadReadingBundle(slug).then((loaded) => {
      if (!alive) return;
      setReadingAudioMap(loaded.audioMap);
      setBundle(loaded);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (!bundle) {
    return (
      <main id="rt-main" className="rt-start">
        <div className="rt-start-card">
          <p className="rt-start-sub">Đang tải đề Reading...</p>
        </div>
      </main>
    );
  }

  return <ReadingSession key={bundle.slug} bundle={bundle} />;
}

function ReadingSession({ bundle }: { bundle: ReadingTestBundle }) {
  const {
    test: READING_TEST,
    allQuestions: ALL_QUESTIONS,
    passageById: PASSAGE_BY_ID,
    questionByNum: QUESTION_BY_NUM,
    storageKey: STORAGE_KEY,
  } = bundle;
  const TEST_SECONDS = READING_TEST.durationMinutes * 60;
  const initial = useMemo(() => loadSaved(STORAGE_KEY, TEST_SECONDS), [STORAGE_KEY, TEST_SECONDS]);
  const showDemoTools = useMemo(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("demo") === "1",
    [],
  );
  const initialReport = useMemo(() => {
    if (initial?.submittedAt && (initial.lastMode === "summary" || initial.lastMode === "review")) {
      return buildDiagnosticReport(READING_TEST, initial.answers, Math.max(10, TEST_SECONDS - initial.secondsLeft));
    }
    return null;
  }, [initial]);

  const [mode, setMode] = useState<Mode>(() => {
    if (initialReport && (initial?.lastMode === "summary" || initial?.lastMode === "review")) {
      return initial.lastMode;
    }
    return "start";
  });
  const [activePassageId, setActivePassageId] = useState<string>(READING_TEST.passages[0].id);
  const [answers, setAnswers] = useState<AnswersMap>(() => initial?.answers ?? {});
  const [flagged, setFlagged] = useState<Set<number>>(() => new Set(initial?.flagged ?? []));
  const [highlights, setHighlights] = useState<PassageHighlight[]>(() => initial?.highlights ?? []);
  const [secondsLeft, setSecondsLeft] = useState<number>(() => initial?.secondsLeft ?? TEST_SECONDS);
  const [fontScale, setFontScale] = useState(1);
  const [splitPct, setSplitPct] = useState(50);
  const [selectedQNum, setSelectedQNum] = useState<number>(1);
  const [report, setReport] = useState<DiagnosticReport | null>(() => initialReport);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [timerNotice, setTimerNotice] = useState("");
  const [student, setStudent] = useState<MockStudent | null>(() => loadStudent());
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Review state
  const [reviewFilter, setReviewFilter] = useState<"wrong" | "all">("wrong");
  const [reviewQueueIdx, setReviewQueueIdx] = useState(0);
  const [reviewStepIdx, setReviewStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [spotlightOn, setSpotlightOn] = useState(true);
  const [mobileReviewTab, setMobileReviewTab] = useState<"source" | "questions">("questions");

  const splitRef = useRef<HTMLElement | null>(null);
  const passageScrollRef = useRef<HTMLDivElement | null>(null);
  const questionScrollRef = useRef<HTMLDivElement | null>(null);
  const draggingSplitRef = useRef(false);
  const latestSecondsRef = useRef(secondsLeft);
  latestSecondsRef.current = secondsLeft;

  const passageRanges = useMemo(() => {
    const out: Record<string, number[]> = {};
    for (const p of READING_TEST.passages) {
      out[p.id] = ALL_QUESTIONS.filter((q) => q.passageId === p.id).map((q) => q.number);
    }
    return out;
  }, []);

  const answeredCount = useMemo(
    () =>
      ALL_QUESTIONS.filter((q) => {
        const v = answers[q.number];
        return typeof v === "string" ? v.trim().length > 0 : Array.isArray(v) && v.length > 0;
      }).length,
    [answers],
  );

  // Persist immediately on meaningful state changes (never every 1s tick)
  useEffect(() => {
    saveState(STORAGE_KEY, {
      answers,
      flagged: [...flagged],
      highlights,
      secondsLeft: latestSecondsRef.current,
      submittedAt: report ? Date.now() : initial?.submittedAt,
      lastBand: report?.band ?? initial?.lastBand,
      lastScore: report?.score ?? initial?.lastScore,
      lastMode: mode === "start" ? initial?.lastMode : mode,
    });
  }, [STORAGE_KEY, answers, flagged, highlights, report, mode, initial?.submittedAt, initial?.lastBand, initial?.lastScore, initial?.lastMode]);

  // Throttle timer persistence every 10s + on visibility hidden
  useEffect(() => {
    if (mode !== "test") return;
    if (secondsLeft % 10 === 0 || secondsLeft === 0) {
      saveState(STORAGE_KEY, {
        answers,
        flagged: [...flagged],
        highlights,
        secondsLeft,
        submittedAt: report ? Date.now() : initial?.submittedAt,
        lastBand: report?.band ?? initial?.lastBand,
        lastScore: report?.score ?? initial?.lastScore,
        lastMode: "test",
      });
    }
  }, [STORAGE_KEY, mode, secondsLeft, answers, flagged, highlights, report, initial?.submittedAt, initial?.lastBand, initial?.lastScore]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        saveState(STORAGE_KEY, {
          answers,
          flagged: [...flagged],
          highlights,
          secondsLeft: latestSecondsRef.current,
          submittedAt: report ? Date.now() : initial?.submittedAt,
          lastBand: report?.band ?? initial?.lastBand,
          lastScore: report?.score ?? initial?.lastScore,
          lastMode: mode === "start" ? initial?.lastMode : mode,
        });
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [answers, flagged, highlights, report, mode, initial?.submittedAt, initial?.lastBand, initial?.lastScore, initial?.lastMode]);

  // Countdown timer during test mode
  useEffect(() => {
    if (mode !== "test" || secondsLeft <= 0) return;
    const t = window.setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [mode, secondsLeft]);

  useEffect(() => {
    trackPageView();
    const syncStudent = () => setStudent(loadStudent());
    window.addEventListener("pageshow", syncStudent);
    window.addEventListener("storage", syncStudent);
    return () => {
      window.removeEventListener("pageshow", syncStudent);
      window.removeEventListener("storage", syncStudent);
    };
  }, []);

  // Accessible timer warnings & auto-submit at 00:00
  useEffect(() => {
    if (mode !== "test") return;
    if (secondsLeft === 300) setTimerNotice("Còn 5 phút làm bài.");
    else if (secondsLeft === 60) setTimerNotice("Còn 1 phút làm bài.");
    else if (secondsLeft === 0) {
      setTimerNotice("Hết giờ! Hệ thống đã tự động nộp bài.");
      const r = buildDiagnosticReport(READING_TEST, answers, TEST_SECONDS);
      setReport(r);
      setConfirmSubmitOpen(false);
      setMode("summary");
      trackEvent("test_submit", READING_TEST.id);
      void submitMockAttempt({
        testId: READING_TEST.id,
        skill: "reading",
        score: r.score,
        total: r.total,
        band: r.band,
        timeSpentSeconds: TEST_SECONDS,
        wrongNumbers: r.wrongNumbers,
        topTraps: r.topTraps.map((t) => ({ name: t.name, count: t.count, questionNumbers: t.questionNumbers })),
        answers,
        student,
      });
    }
  }, [mode, secondsLeft, answers, student]);

  // Resizable split-pane Pointer Events handler (desktop)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingSplitRef.current) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setSplitPct(Math.max(32, Math.min(68, pct)));
    };
    const onUp = () => {
      draggingSplitRef.current = false;
      document.body.classList.remove("rt-resizing");
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  const performSubmit = useCallback(
    (overrideAnswers?: AnswersMap) => {
      const useAnswers = overrideAnswers ?? answers;
      if (overrideAnswers) setAnswers(overrideAnswers);
      const elapsed = Math.max(10, TEST_SECONDS - secondsLeft);
      const built = buildDiagnosticReport(READING_TEST, useAnswers, elapsed);
      setReport(built);
      setConfirmSubmitOpen(false);
      setMode("summary");
      window.scrollTo({ top: 0 });
      trackEvent("test_submit", READING_TEST.id);
      void submitMockAttempt({
        testId: READING_TEST.id,
        skill: "reading",
        score: built.score,
        total: built.total,
        band: built.band,
        timeSpentSeconds: elapsed,
        wrongNumbers: built.wrongNumbers,
        topTraps: built.topTraps.map((t) => ({ name: t.name, count: t.count, questionNumbers: t.questionNumbers })),
        answers: useAnswers,
        student,
      });
    },
    [answers, secondsLeft, student],
  );

  const requestSubmit = useCallback(() => {
    if (answeredCount < ALL_QUESTIONS.length || flagged.size > 0) {
      setConfirmSubmitOpen(true);
    } else {
      performSubmit();
    }
  }, [answeredCount, flagged.size, performSubmit]);

  const handleRunDemo = useCallback(() => {
    const demo = generateDemoAnswers(READING_TEST);
    setAnswers(demo);
    setSecondsLeft(Math.max(420, TEST_SECONDS - 2410));
    const built = buildDiagnosticReport(READING_TEST, demo, 2410);
    setReport(built);
    setConfirmSubmitOpen(false);
    setMode("summary");
    window.scrollTo({ top: 0 });
  }, []);

  const handleRestartAll = useCallback(() => {
    setAnswers({});
    setFlagged(new Set());
    setHighlights([]);
    setSecondsLeft(TEST_SECONDS);
    setReport(null);
    setActivePassageId(READING_TEST.passages[0].id);
    setSelectedQNum(1);
    setConfirmSubmitOpen(false);
    setMode("test");
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const handleRetryWrong = useCallback(() => {
    if (!report) return;
    const nextAnswers: AnswersMap = { ...answers };
    for (const qNum of report.wrongNumbers) {
      delete nextAnswers[qNum];
    }
    setAnswers(nextAnswers);
    setReport(null);
    const firstWrong = report.wrongNumbers[0] ?? 1;
    const q = QUESTION_BY_NUM[firstWrong];
    if (q) setActivePassageId(q.passageId);
    setSelectedQNum(firstWrong);
    setMode("test");
  }, [answers, report]);

  // Review queue & active steps
  const reviewQueue = useMemo(() => {
    if (!report) return [];
    if (reviewFilter === "wrong" && report.wrongNumbers.length > 0) {
      return report.wrongNumbers;
    }
    return ALL_QUESTIONS.map((q) => q.number);
  }, [report, reviewFilter]);

  const activeReviewQNum = reviewQueue[reviewQueueIdx] ?? reviewQueue[0];
  const activeReviewQ = activeReviewQNum ? QUESTION_BY_NUM[activeReviewQNum] : undefined;
  const activeReviewResult =
    activeReviewQNum && report ? report.resultsByNum[activeReviewQNum] : undefined;

  const reviewSteps = useMemo(() => {
    if (!activeReviewQ || !activeReviewResult) return [];
    return buildQuestionReviewSteps(activeReviewQ, activeReviewResult);
  }, [activeReviewQ, activeReviewResult]);

  const currentStep =
    mode === "review" ? (reviewSteps[reviewStepIdx] ?? reviewSteps[0] ?? null) : null;

  const startReview = useCallback(
    (filter: "wrong" | "all", startQNum?: number) => {
      if (!report) return;
      const effectiveFilter =
        filter === "wrong" && report.wrongNumbers.length === 0 ? "all" : filter;
      const queue =
        effectiveFilter === "wrong"
          ? report.wrongNumbers
          : ALL_QUESTIONS.map((q) => q.number);
      const targetIdx = startQNum ? Math.max(0, queue.indexOf(startQNum)) : 0;
      const qNum = queue[targetIdx];
      const q = QUESTION_BY_NUM[qNum];
      setReviewFilter(effectiveFilter);
      setReviewQueueIdx(targetIdx);
      setReviewStepIdx(0);
      setSelectedQNum(qNum);
      if (q) setActivePassageId(q.passageId);
      setPlaying(true);
      setSpotlightOn(true);
      setMobileReviewTab("questions");
      setMode("review");
      trackEvent("review_start", READING_TEST.id);
    },
    [report],
  );

  // Sync active mobile Review tab with the current choreography focus
  useEffect(() => {
    if (mode !== "review" || !currentStep) return;
    if (currentStep.focus.zoomTarget === "passage") {
      setMobileReviewTab("source");
    } else if (currentStep.focus.zoomTarget === "question") {
      setMobileReviewTab("questions");
    }
  }, [mode, currentStep]);

  // Auto-switch passage & scroll both evidence (left) and question (right) into view
  useEffect(() => {
    if (mode !== "review" || !activeReviewQ || !currentStep) return;
    if (activePassageId !== activeReviewQ.passageId) {
      setActivePassageId(activeReviewQ.passageId);
    }
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
    const timer = window.setTimeout(() => {
      const evEl = currentStep.focus.passageEvId
        ? document.querySelector<HTMLElement>(`[data-ev="${currentStep.focus.passageEvId}"]`)
        : null;
      evEl?.scrollIntoView({ behavior, block: "center" });
      document
        .querySelector<HTMLElement>(`[data-q="${currentStep.focus.questionNum}"]`)
        ?.scrollIntoView({ behavior, block: "center" });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [mode, activeReviewQ, currentStep, activePassageId]);

  const goNextStep = useCallback(() => {
    if (reviewStepIdx < reviewSteps.length - 1) {
      setReviewStepIdx((i) => i + 1);
    } else if (reviewQueueIdx < reviewQueue.length - 1) {
      const nextIdx = reviewQueueIdx + 1;
      setReviewQueueIdx(nextIdx);
      setReviewStepIdx(0);
      setSelectedQNum(reviewQueue[nextIdx]);
    } else {
      setPlaying(false);
    }
  }, [reviewStepIdx, reviewSteps.length, reviewQueueIdx, reviewQueue]);

  const goPrevStep = useCallback(() => {
    if (reviewStepIdx > 0) {
      setReviewStepIdx((i) => i - 1);
    } else if (reviewQueueIdx > 0) {
      const prevIdx = reviewQueueIdx - 1;
      setReviewQueueIdx(prevIdx);
      setReviewStepIdx(0);
      setSelectedQNum(reviewQueue[prevIdx]);
    }
  }, [reviewStepIdx, reviewQueueIdx, reviewQueue]);

  // Speak each review step using pre-rendered VieNeu-TTS MP3s from audio.json
  useEffect(() => {
    if (mode !== "review" || !playing || !currentStep) {
      stopAllSpeech();
      return;
    }
    let advanceTimer: number | undefined;
    const stop = playSpokenLine({
      audioKey: currentStep.id,
      text: currentStep.say,
      who: currentStep.who,
      rate: speed,
      muted,
      onEnd: () => {
        advanceTimer = window.setTimeout(goNextStep, 450);
      },
    });
    return () => {
      window.clearTimeout(advanceTimer);
      stop();
    };
  }, [mode, playing, currentStep, speed, muted, goNextStep]);

  useEffect(() => {
    if (mode !== "review") stopAllSpeech();
    return () => stopAllSpeech();
  }, [mode]);

  // Keyboard shortcuts during review
  useEffect(() => {
    if (mode !== "review") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select")) return;
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => {
          if (p) stopAllSpeech();
          return !p;
        });
      } else if (e.key === "ArrowRight") {
        goNextStep();
      } else if (e.key === "ArrowLeft") {
        goPrevStep();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, goNextStep, goPrevStep]);

  const handleJump = useCallback(
    (qNum: number, passageId: string) => {
      setActivePassageId(passageId);
      setSelectedQNum(qNum);
      setMobileReviewTab("questions");
      if (mode === "review" && report) {
        const idxInCur = reviewQueue.indexOf(qNum);
        if (idxInCur >= 0) {
          setReviewQueueIdx(idxInCur);
          setReviewStepIdx(0);
          setPlaying(true);
        } else {
          const allQueue = ALL_QUESTIONS.map((q) => q.number);
          setReviewFilter("all");
          setReviewQueueIdx(Math.max(0, allQueue.indexOf(qNum)));
          setReviewStepIdx(0);
          setPlaying(true);
        }
      } else {
        const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
        window.setTimeout(() => {
          document
            .querySelector<HTMLElement>(`[data-q="${qNum}"]`)
            ?.scrollIntoView({ behavior, block: "center" });
        }, 60);
      }
    },
    [mode, report, reviewQueue],
  );

  const activePassage = PASSAGE_BY_ID[activePassageId] ?? READING_TEST.passages[0];
  const activeGroups = useMemo(
    () => READING_TEST.groups.filter((g) => g.passageId === activePassage.id),
    [activePassage.id],
  );

  // ---------------- Start Screen ----------------
  if (mode === "start") {
    return (
      <main id="rt-main" className="rt-start">
        <div className="rt-start-card">
          <div className="rt-start-top-link">
            <a href="/ielts-test/" className="rt-link-btn">
              <ArrowLeftIcon size={14} /> Chọn đề khác
            </a>
          </div>
          <div className="rt-start-brand">
            <Logo size={36} />
            <span className="rt-brand-name">UpWind Academic Reading</span>
          </div>
          <h1>{READING_TEST.title}</h1>
          <p className="rt-start-sub">{READING_TEST.subtitle}</p>

          <div className="rt-start-stats">
            <div>
              <strong>3</strong>
              <span>Passages</span>
            </div>
            <div>
              <strong>40</strong>
              <span>Câu hỏi</span>
            </div>
            <div>
              <strong>60p</strong>
              <span>Thời gian</span>
            </div>
            <div>
              <strong>8 dạng</strong>
              <span>IELTS chuẩn</span>
            </div>
          </div>

          <div className="rt-start-features">
            <div>
              <b>1. Thi máy chia đôi màn hình</b>
              <p>Kéo chỉnh độ rộng bài đọc, bôi đen highlight vàng, gắn cờ câu phân vân và nhảy nhanh 1–40 câu.</p>
            </div>
            <div>
              <b>2. Chỉ rõ bẫy sai bằng lời dễ hiểu</b>
              <p>Chấm Band tự động, giải thích thẳng bạn bị lừa bởi bẫy gì (tự suy diễn, sai mức độ, nhầm người, ngược nghĩa…) bằng tiếng Việt tự nhiên.</p>
            </div>
            <div>
              <b>3. Đầy đủ giọng chữa cho cả 40 câu</b>
              <p>Cô Anh Thư chỉ thẳng vào câu dẫn chứng ngay trên bài đọc — kể cả câu đúng lẫn câu sai.</p>
            </div>
          </div>

          <div className="rt-start-cast">
            <div className="rt-cast-item">
              <AnimatedAvatar who="teacher" mood="smile" size={62} animate={false} />
              <b>Cô Anh Thư</b>
              <small>Giáo viên · IELTS 8.0</small>
            </div>
            <div className="rt-cast-item">
              <AnimatedAvatar who="minh" mood="thinking" size={62} animate={false} />
              <b>Minh</b>
              <small>Bạn cùng lớp</small>
            </div>
            <div className="rt-cast-item">
              <AnimatedAvatar who="lan" mood="smile" size={62} animate={false} />
              <b>Lan</b>
              <small>Bạn cùng lớp</small>
            </div>
          </div>

          <div className="rt-start-actions">
            <button
              type="button"
              className="rt-btn primary big"
              onClick={() => {
                if (!student) {
                  trackEvent("login_open", "reading_start");
                  setLoginModalOpen(true);
                } else {
                  trackEvent("test_start", READING_TEST.id);
                  setMode("test");
                }
              }}
            >
              {answeredCount > 0 ? `Tiếp tục bài làm (${answeredCount}/40)` : "Bắt đầu làm đề (60 phút)"}
            </button>
            {showDemoTools && (
              <button type="button" className="rt-btn ghost big" onClick={handleRunDemo}>
                <ZapIcon size={16} /> Điền thử bài mẫu (26/40) để xem chữa ngay
              </button>
            )}
          </div>

          {student && (
            <div className="uw-student-pill-wrap">
              <span className="uw-student-pill">
                <UserIcon size={13} />
                <span>
                  <b>{student.name}</b> ({student.email})
                </span>
                <button
                  type="button"
                  className="uw-student-action"
                  onClick={() => {
                    void logoutStudent();
                    setStudent(null);
                    setLoginModalOpen(true);
                  }}
                >
                  Đổi tài khoản
                </button>
              </span>
            </div>
          )}

          <p className="rt-source-note">{READING_TEST.sourceNote}</p>
        </div>

        <StudentLoginModal
          open={loginModalOpen}
          initialStudent={student}
          onClose={() => setLoginModalOpen(false)}
          onSuccess={(s) => {
            setStudent(s);
            setLoginModalOpen(false);
            trackEvent("login_success", "reading");
            trackEvent("test_start", READING_TEST.id);
            setMode("test");
          }}
        />
      </main>
    );
  }

  // ---------------- Diagnostic Summary Screen ----------------
  if (mode === "summary" && report) {
    return (
      <DiagnosticSummary
        report={report}
        onStartReview={startReview}
        onRetryWrong={handleRetryWrong}
        onBackToTest={() => setMode("test")}
        onRestartAll={handleRestartAll}
      />
    );
  }

  // ---------------- Test & In-Page Review Shell ----------------
  const isReview = mode === "review";
  const timerUrgent = !isReview && secondsLeft < 300;
  const blankCount = ALL_QUESTIONS.length - answeredCount;

  return (
    <div
      className={
        "rt-shell" +
        (isReview ? " is-review-mode" : "") +
        (isReview ? ` mob-tab-${mobileReviewTab}` : "")
      }
    >
      <a href="#rt-main" className="uw-skip-link">
        Chuyển tới nội dung chính
      </a>
      <span className="uw-sr-only" role="alert">
        {timerNotice}
      </span>

      {/* Sticky Responsive Exam Header */}
      <header className="rt-header">
        <a href="/ielts-test/" className="rt-brand-btn" aria-label="Về danh sách đề thi" title="Về danh sách đề thi">
          <ArrowLeftIcon size={15} className="rt-back-ico" />
          <Logo size={26} />
          <span className="rt-brand-txt">Đề</span>
        </a>

        <h1 className="uw-sr-only">
          {isReview ? "Chữa bài IELTS Academic Reading" : "Thi thử IELTS Academic Reading"}
        </h1>

        {/* Passage switcher tabs */}
        <div className="rt-passage-tabs" role="tablist" aria-label="Chọn passage">
          {READING_TEST.passages.map((p) => {
            const nums = passageRanges[p.id] ?? [];
            const doneInP = nums.filter((n) => {
              const v = answers[n];
              return typeof v === "string" ? v.trim().length > 0 : Array.isArray(v) && v.length > 0;
            }).length;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === activePassageId}
                aria-controls="rt-main"
                className={"rt-ptab" + (p.id === activePassageId ? " active" : "")}
                onClick={() => {
                  setActivePassageId(p.id);
                  passageScrollRef.current?.scrollTo({ top: 0 });
                  questionScrollRef.current?.scrollTo({ top: 0 });
                }}
              >
                P{p.number} <small>{doneInP}/{nums.length}</small>
              </button>
            );
          })}
        </div>

        <div className="rt-header-right">
          <div className="rt-font-ctl hide-sm" aria-label="Cỡ chữ">
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.max(0.88, +(s - 0.08).toFixed(2)))}
              aria-label="Giảm cỡ chữ"
              title="Giảm cỡ chữ"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => setFontScale((s) => Math.min(1.24, +(s + 0.08).toFixed(2)))}
              aria-label="Tăng cỡ chữ"
              title="Tăng cỡ chữ"
            >
              A+
            </button>
          </div>

          {!isReview ? (
            <>
              <span className={"rt-timer" + (timerUrgent ? " urgent" : "")} aria-label="Thời gian còn lại">
                <ClockIcon size={14} /> {formatTimeMMSS(secondsLeft)}
              </span>
              {showDemoTools && (
                <button
                  type="button"
                  className="rt-btn ghost sm hide-sm"
                  onClick={handleRunDemo}
                  title="Điền nhanh bài mẫu 26/40 để thử tính năng chữa bài"
                >
                  Demo
                </button>
              )}
              <button type="button" className="rt-btn primary sm" onClick={requestSubmit}>
                <span className="rt-submit-full">Nộp bài ({answeredCount}/40)</span>
                <span className="rt-submit-short">Nộp ({answeredCount})</span>
              </button>
            </>
          ) : (
            <>
              {report && (
                <span className="rt-review-score">
                  <span className="hide-xs">Band {report.band.toFixed(1)} · </span>
                  {report.score}/40
                </span>
              )}
              <button
                type="button"
                className="rt-btn ghost sm"
                onClick={() => {
                  setPlaying(false);
                  setMode("summary");
                }}
              >
                <span className="hide-xs">Báo cáo lỗi</span>
                <span className="show-xs">Báo cáo</span>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Submit confirmation banner/dialog */}
      {confirmSubmitOpen && (
        <div className="uw-confirm-backdrop" role="presentation" onClick={() => setConfirmSubmitOpen(false)}>
          <div
            className="uw-confirm-card"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="rt-confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="rt-confirm-title">Xác nhận nộp bài Reading?</h2>
            <p>
              Bạn đã làm <b>{answeredCount}/40</b> câu
              {blankCount > 0 ? (
                <>
                  , còn <b className="rt-bad-txt">{blankCount} câu bỏ trống</b>
                </>
              ) : null}
              {flagged.size > 0 ? (
                <>
                  {" "}
                  và <b>{flagged.size} câu đang gắn cờ</b>
                </>
              ) : null}
              .
            </p>
            <div className="uw-confirm-actions">
              <button type="button" className="rt-btn ghost sm" onClick={() => setConfirmSubmitOpen(false)}>
                Làm tiếp
              </button>
              <button type="button" className="rt-btn primary sm" onClick={() => performSubmit()}>
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Comic Teacher Stage (Review Mode) */}
      {isReview && activeReviewQ && activeReviewResult && reviewSteps.length > 0 && (
        <TeacherReviewDock
          question={activeReviewQ}
          result={activeReviewResult}
          steps={reviewSteps}
          stepIdx={reviewStepIdx}
          playing={playing}
          speed={speed}
          muted={muted}
          spotlightOn={spotlightOn}
          queuePos={reviewQueueIdx}
          queueTotal={reviewQueue.length}
          onTogglePlay={() => {
            setPlaying((p) => {
              if (p) stopAllSpeech();
              return !p;
            });
          }}
          onPrevStep={goPrevStep}
          onNextStep={goNextStep}
          onCycleSpeed={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
          onToggleMute={() =>
            setMuted((m) => {
              if (!m) stopAllSpeech();
              return !m;
            })
          }
          onToggleSpotlight={() => setSpotlightOn((s) => !s)}
          onPrevQuestion={() => {
            if (reviewQueueIdx <= 0) return;
            stopAllSpeech();
            const prevIdx = reviewQueueIdx - 1;
            setReviewQueueIdx(prevIdx);
            setReviewStepIdx(0);
            setSelectedQNum(reviewQueue[prevIdx]);
            setPlaying(true);
          }}
          onNextQuestion={() => {
            if (reviewQueueIdx >= reviewQueue.length - 1) return;
            stopAllSpeech();
            const nextIdx = reviewQueueIdx + 1;
            setReviewQueueIdx(nextIdx);
            setReviewStepIdx(0);
            setSelectedQNum(reviewQueue[nextIdx]);
            setPlaying(true);
          }}
          onPauseForQA={() => {
            stopAllSpeech();
            setPlaying(false);
          }}
        />
      )}

      {/* Single-focus Mobile Review Tab Bar (<768px) */}
      {isReview && (
        <div className="uw-mobile-review-tabs" role="tablist" aria-label="Chuyển giữa bài đọc và câu hỏi">
          <button
            type="button"
            role="tab"
            aria-selected={mobileReviewTab === "source"}
            className={mobileReviewTab === "source" ? "active" : ""}
            onClick={() => setMobileReviewTab("source")}
          >
            <BookOpenIcon size={14} /> Bài đọc P{activePassage.number}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileReviewTab === "questions"}
            className={mobileReviewTab === "questions" ? "active" : ""}
            onClick={() => setMobileReviewTab("questions")}
          >
            <FileTextIcon size={14} /> Câu hỏi {activeReviewQNum ? `(Q${activeReviewQNum})` : ""}
          </button>
        </div>
      )}

      {/* Split-Pane Main Workspace */}
      <main
        id="rt-main"
        ref={splitRef}
        className="rt-split"
        style={{ "--rt-left": `${splitPct}%` } as CSSProperties}
      >
        <PassagePane
          passage={activePassage}
          mode={isReview ? "review" : "test"}
          fontScale={fontScale}
          highlights={highlights}
          onAddHighlight={(paraId, text) =>
            setHighlights((prev) => [
              ...prev,
              { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, paraId, text, createdAt: Date.now() },
            ])
          }
          onRemoveHighlight={(id) =>
            setHighlights((prev) => prev.filter((h) => h.id !== id))
          }
          onClearHighlights={(passageId) => {
            const p = PASSAGE_BY_ID[passageId];
            if (!p) return;
            setHighlights((prev) => prev.filter((h) => !h.paraId.startsWith(`p${p.number}-`)));
          }}
          activeEvId={currentStep?.focus.passageEvId}
          activeParaId={currentStep?.focus.passageParaId}
          activeQuestionNum={currentStep?.focus.questionNum}
          zoomActive={currentStep?.focus.zoomTarget === "passage"}
          scrollRef={passageScrollRef}
        />

        <div
          className="rt-resizer"
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label="Kéo hoặc dùng phím mũi tên để thay đổi độ rộng bài đọc"
          aria-valuemin={32}
          aria-valuemax={68}
          aria-valuenow={Math.round(splitPct)}
          onPointerDown={(e) => {
            draggingSplitRef.current = true;
            e.currentTarget.setPointerCapture?.(e.pointerId);
            document.body.classList.add("rt-resizing");
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setSplitPct((p) => Math.max(32, p - 2));
            else if (e.key === "ArrowRight") setSplitPct((p) => Math.min(68, p + 2));
          }}
        />

        <QuestionPane
          groups={activeGroups}
          answers={answers}
          flagged={flagged}
          mode={isReview ? "review" : "test"}
          fontScale={fontScale}
          resultsByNum={report?.resultsByNum ?? {}}
          activeQuestionNum={isReview ? activeReviewQNum : selectedQNum}
          revealAnswer={Boolean(currentStep?.focus.revealAnswer)}
          onChangeAnswer={(qNum, val) =>
            setAnswers((prev) => ({ ...prev, [qNum]: val }))
          }
          onToggleFlag={(qNum) =>
            setFlagged((prev) => {
              const next = new Set(prev);
              if (next.has(qNum)) next.delete(qNum);
              else next.add(qNum);
              return next;
            })
          }
          onSelectQuestion={(qNum) => setSelectedQNum(qNum)}
          onJumpToReviewQ={(qNum) => {
            const q = QUESTION_BY_NUM[qNum];
            if (q) handleJump(qNum, q.passageId);
          }}
          scrollRef={questionScrollRef}
        />
      </main>

      {/* In-Page Spotlight + Laser Overlay (scoped to .rt-split) */}
      <PageStageOverlay
        step={currentStep}
        enabled={isReview && spotlightOn}
        splitRef={splitRef}
        passageRef={passageScrollRef}
        questionRef={questionScrollRef}
      />

      {/* 1–40 Bottom Palette */}
      <BottomPalette
        passages={READING_TEST.passages.map((p) => ({ id: p.id, number: p.number }))}
        passageRanges={passageRanges}
        activePassageId={activePassageId}
        activeQuestionNum={isReview ? activeReviewQNum : selectedQNum}
        answers={answers}
        flagged={flagged}
        mode={isReview ? "review" : "test"}
        resultsByNum={report?.resultsByNum ?? {}}
        reviewFilter={reviewFilter}
        onToggleFilter={(f) => startReview(f)}
        onJump={handleJump}
      />
    </div>
  );
}
