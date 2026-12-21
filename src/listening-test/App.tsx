// Full End-to-End IELTS Listening Mock Test + Transcript Replay + Top Comic Teacher Review Stage.
// Flow: 'intro' -> 'test' -> 'summary' -> 'review'

import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeftIcon,
  ClockIcon,
  FileTextIcon,
  HeadphonesIcon,
  LockIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  UserIcon,
  Volume2Icon,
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
import { AnimatedAvatar } from "../reading-test/components/AnimatedAvatar";
import { ListeningDiagnosticSummary } from "./components/ListeningDiagnosticSummary";
import { ListeningQuestionPane } from "./components/ListeningQuestionPane";
import { ListeningReviewStage } from "./components/ListeningReviewStage";
import { ListeningStageOverlay } from "./components/ListeningStageOverlay";
import { TranscriptPane } from "./components/TranscriptPane";
import {
  DEFAULT_LISTENING_BUNDLE,
  isSyncListeningSlug,
  loadListeningBundle,
  resolveListeningTestSlug,
  type ListeningTestBundle,
} from "./tests/registry";
import type { AnswersMap, ListeningDiagnosticReport } from "./types";
import {
  formatTimeMMSS,
  playExamClip,
  playTeacherVoice,
  setListeningAudioMap,
  stopAllListeningAudio,
  stopExamClip,
} from "./utils/audioPlayer";
import {
  buildListeningDiagnosticReport,
  buildListeningReviewSteps,
  generateListeningDemoAnswers,
} from "./utils/grading";

type Mode = "intro" | "test" | "summary" | "review";

interface PersistedListening {
  answers: AnswersMap;
  flagged: number[];
  secondsLeft: number;
  submittedAt?: number;
  lastBand?: number;
  lastScore?: number;
  lastMode?: "test" | "summary" | "review";
}

function loadSaved(storageKey: string, defaultSeconds: number): PersistedListening | null {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    const p = JSON.parse(raw) as Partial<PersistedListening>;
    return {
      answers: p.answers ?? {},
      flagged: Array.isArray(p.flagged) ? p.flagged : [],
      secondsLeft: typeof p.secondsLeft === "number" ? p.secondsLeft : defaultSeconds,
      submittedAt: p.submittedAt,
      lastBand: p.lastBand,
      lastScore: p.lastScore,
      lastMode: p.lastMode,
    };
  } catch {
    return null;
  }
}

function saveState(storageKey: string, payload: PersistedListening) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(payload));
  } catch {
    // ignore storage errors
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
  const slug = useMemo(() => resolveListeningTestSlug(), []);
  const [bundle, setBundle] = useState<ListeningTestBundle | null>(() =>
    isSyncListeningSlug(slug) ? DEFAULT_LISTENING_BUNDLE : null,
  );

  useEffect(() => {
    if (isSyncListeningSlug(slug)) {
      setListeningAudioMap(DEFAULT_LISTENING_BUNDLE.audioMap);
      setBundle(DEFAULT_LISTENING_BUNDLE);
      return;
    }
    let alive = true;
    void loadListeningBundle(slug).then((loaded) => {
      if (!alive) return;
      setListeningAudioMap(loaded.audioMap);
      setBundle(loaded);
    });
    return () => {
      alive = false;
    };
  }, [slug]);

  if (!bundle) {
    return (
      <main id="lt-main" className="rt-start">
        <div className="rt-start-card">
          <p className="rt-start-sub">Đang tải đề Listening...</p>
        </div>
      </main>
    );
  }

  return <ListeningSession key={bundle.slug} bundle={bundle} />;
}

function ListeningSession({ bundle }: { bundle: ListeningTestBundle }) {
  const {
    test: LISTENING_TEST,
    allQuestions: ALL_LISTENING_QUESTIONS,
    partById: PART_BY_ID,
    questionByNum: LISTENING_Q_BY_NUM,
    timestamps: TIMESTAMPS,
    storageKey: STORAGE_KEY,
  } = bundle;
  const TEST_SECONDS = LISTENING_TEST.durationMinutes * 60;
  const initial = useMemo(() => loadSaved(STORAGE_KEY, TEST_SECONDS), [STORAGE_KEY, TEST_SECONDS]);
  const showDemoTools = useMemo(
    () =>
      typeof window !== "undefined" &&
      new URLSearchParams(window.location.search).get("demo") === "1",
    [],
  );
  const initialReport = useMemo(() => {
    if (initial?.submittedAt && (initial.lastMode === "summary" || initial.lastMode === "review")) {
      return buildListeningDiagnosticReport(LISTENING_TEST, initial.answers, Math.max(10, TEST_SECONDS - initial.secondsLeft));
    }
    return null;
  }, [initial]);

  const [mode, setMode] = useState<Mode>(() => {
    if (initialReport && (initial?.lastMode === "summary" || initial?.lastMode === "review")) {
      return initial.lastMode;
    }
    return "intro";
  });
  const [activePartId, setActivePartId] = useState<string>(LISTENING_TEST.parts[0].id);
  const [answers, setAnswers] = useState<AnswersMap>(() => initial?.answers ?? {});
  const [flagged, setFlagged] = useState<Set<number>>(() => new Set(initial?.flagged ?? []));
  const [secondsLeft, setSecondsLeft] = useState<number>(() => initial?.secondsLeft ?? TEST_SECONDS);
  const [fontScale, setFontScale] = useState(1);
  const [splitPct, setSplitPct] = useState(48);
  const [selectedQNum, setSelectedQNum] = useState<number>(1);
  const [report, setReport] = useState<ListeningDiagnosticReport | null>(() => initialReport);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [timerNotice, setTimerNotice] = useState("");
  const [audioError, setAudioError] = useState<string | null>(null);
  const [student, setStudent] = useState<MockStudent | null>(() => loadStudent());
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  // Sound check & exam audio state
  const [scPlaying, setScPlaying] = useState(false);
  const scAudioRef = useRef<HTMLAudioElement | null>(null);
  const examAudioRef = useRef<HTMLAudioElement | null>(null);
  const [examPlaying, setExamPlaying] = useState(false);
  const [examTime, setExamTime] = useState(0);
  const [examDur, setExamDur] = useState(0);
  const [examRate, setExamRate] = useState(1);

  // Review state
  const [reviewFilter, setReviewFilter] = useState<"wrong" | "all">("wrong");
  const [reviewQueueIdx, setReviewQueueIdx] = useState(0);
  const [reviewStepIdx, setReviewStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [muted, setMuted] = useState(false);
  const [spotlightOn, setSpotlightOn] = useState(true);
  const [clipPlaying, setClipPlaying] = useState<{ key: string; rate: number } | null>(null);
  const [mobileReviewTab, setMobileReviewTab] = useState<"source" | "questions">("questions");

  const splitRef = useRef<HTMLElement | null>(null);
  const transcriptScrollRef = useRef<HTMLDivElement | null>(null);
  const questionScrollRef = useRef<HTMLDivElement | null>(null);
  const draggingSplitRef = useRef(false);
  const latestSecondsRef = useRef(secondsLeft);
  latestSecondsRef.current = secondsLeft;

  const partRanges = useMemo(() => {
    const out: Record<string, number[]> = {};
    for (const p of LISTENING_TEST.parts) {
      out[p.id] = ALL_LISTENING_QUESTIONS.filter((q) => q.partId === p.id).map((q) => q.number);
    }
    return out;
  }, []);

  const answeredCount = useMemo(
    () => ALL_LISTENING_QUESTIONS.filter((q) => (answers[q.number] ?? "").trim().length > 0).length,
    [answers],
  );

  // Persist immediately on answers/flags/report/mode changes
  useEffect(() => {
    saveState(STORAGE_KEY, {
      answers,
      flagged: [...flagged],
      secondsLeft: latestSecondsRef.current,
      submittedAt: report ? Date.now() : initial?.submittedAt,
      lastBand: report?.band ?? initial?.lastBand,
      lastScore: report?.score ?? initial?.lastScore,
      lastMode: mode === "intro" ? initial?.lastMode : mode,
    });
  }, [STORAGE_KEY, answers, flagged, report, mode, initial?.submittedAt, initial?.lastBand, initial?.lastScore, initial?.lastMode]);

  // Throttle timer persistence every 10s + on visibilitychange
  useEffect(() => {
    if (mode !== "test") return;
    if (secondsLeft % 10 === 0 || secondsLeft === 0) {
      saveState(STORAGE_KEY, {
        answers,
        flagged: [...flagged],
        secondsLeft,
        submittedAt: report ? Date.now() : initial?.submittedAt,
        lastBand: report?.band ?? initial?.lastBand,
        lastScore: report?.score ?? initial?.lastScore,
        lastMode: "test",
      });
    }
  }, [STORAGE_KEY, mode, secondsLeft, answers, flagged, report, initial?.submittedAt, initial?.lastBand, initial?.lastScore]);

  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        saveState(STORAGE_KEY, {
          answers,
          flagged: [...flagged],
          secondsLeft: latestSecondsRef.current,
          submittedAt: report ? Date.now() : initial?.submittedAt,
          lastBand: report?.band ?? initial?.lastBand,
          lastScore: report?.score ?? initial?.lastScore,
          lastMode: mode === "intro" ? initial?.lastMode : mode,
        });
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [answers, flagged, report, mode, initial?.submittedAt, initial?.lastBand, initial?.lastScore, initial?.lastMode]);

  // Countdown during test mode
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
      const built = buildListeningDiagnosticReport(LISTENING_TEST, answers, TEST_SECONDS);
      setReport(built);
      setConfirmSubmitOpen(false);
      setMode("summary");
      trackEvent("test_submit", LISTENING_TEST.id);
      void submitMockAttempt({
        testId: LISTENING_TEST.id,
        skill: "listening",
        score: built.score,
        total: built.total,
        band: built.band,
        timeSpentSeconds: TEST_SECONDS,
        wrongNumbers: built.wrongNumbers,
        topTraps: built.topTraps.map((t) => ({ name: t.name, count: t.count, questionNumbers: t.questionNumbers })),
        answers,
        student,
      });
    }
  }, [mode, secondsLeft, answers, student]);

  // Stop audio cleanly on mode exit
  useEffect(() => {
    if (mode !== "intro") {
      scAudioRef.current?.pause();
      setScPlaying(false);
    }
    if (mode !== "test") {
      examAudioRef.current?.pause();
      setExamPlaying(false);
    }
    if (mode !== "review") {
      stopAllListeningAudio();
      setClipPlaying(null);
    }
    setAudioError(null);
  }, [mode]);

  // Resizable split divider in review mode (Pointer Events)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!draggingSplitRef.current) return;
      setSplitPct(Math.max(32, Math.min(68, (e.clientX / window.innerWidth) * 100)));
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

  const toggleSoundCheck = () => {
    const url = import.meta.env.BASE_URL + LISTENING_TEST.soundCheckAudioUrl.replace(/^\//, "");
    if (!scAudioRef.current) {
      const a = new Audio(url);
      a.onended = () => setScPlaying(false);
      a.onerror = () => {
        setScPlaying(false);
        setAudioError("Không tải được âm thanh kiểm tra tai nghe. Kiểm tra kết nối mạng rồi thử lại.");
      };
      scAudioRef.current = a;
    }
    setAudioError(null);
    if (scPlaying) {
      scAudioRef.current.pause();
      setScPlaying(false);
    } else {
      scAudioRef.current.currentTime = 0;
      scAudioRef.current
        .play()
        .then(() => setScPlaying(true))
        .catch(() => {
          setScPlaying(false);
          setAudioError("Trình duyệt chưa phát được âm thanh thử. Hãy bấm lại hoặc kiểm tra quyền âm thanh.");
        });
    }
  };

  const activePart = PART_BY_ID[activePartId] ?? LISTENING_TEST.parts[0];

  // Reset exam audio ONLY when switching parts (NEVER on playback rate change!)
  useEffect(() => {
    setExamPlaying(false);
    setExamTime(0);
    setExamDur(0);
    setAudioError(null);
    const el = examAudioRef.current;
    if (el) {
      el.pause();
      el.src = import.meta.env.BASE_URL + activePart.audioUrl.replace(/^\//, "");
      el.playbackRate = examRate;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePart.audioUrl]);

  // Update playback rate smoothly WITHOUT resetting playback position
  useEffect(() => {
    if (examAudioRef.current) {
      examAudioRef.current.playbackRate = examRate;
    }
  }, [examRate]);

  const toggleExamAudio = () => {
    const el = examAudioRef.current;
    if (!el) return;
    setAudioError(null);
    if (examPlaying) {
      el.pause();
      setExamPlaying(false);
    } else {
      el.playbackRate = examRate;
      el.play()
        .then(() => setExamPlaying(true))
        .catch(() => {
          setExamPlaying(false);
          setAudioError("Không phát được file nghe Part này. Kiểm tra mạng rồi bấm Thử lại.");
        });
    }
  };

  const performSubmit = useCallback(() => {
    const elapsed = Math.max(10, TEST_SECONDS - secondsLeft);
    const built = buildListeningDiagnosticReport(LISTENING_TEST, answers, elapsed);
    setReport(built);
    setConfirmSubmitOpen(false);
    setMode("summary");
    window.scrollTo({ top: 0 });
    trackEvent("test_submit", LISTENING_TEST.id);
    void submitMockAttempt({
      testId: LISTENING_TEST.id,
      skill: "listening",
      score: built.score,
      total: built.total,
      band: built.band,
      timeSpentSeconds: elapsed,
      wrongNumbers: built.wrongNumbers,
      topTraps: built.topTraps.map((t) => ({ name: t.name, count: t.count, questionNumbers: t.questionNumbers })),
      answers,
      student,
    });
  }, [answers, secondsLeft, student]);

  const requestSubmit = useCallback(() => {
    if (answeredCount < ALL_LISTENING_QUESTIONS.length || flagged.size > 0) {
      setConfirmSubmitOpen(true);
    } else {
      performSubmit();
    }
  }, [answeredCount, flagged.size, performSubmit]);

  const handleRunDemo = useCallback(() => {
    const demo = generateListeningDemoAnswers(LISTENING_TEST);
    setAnswers(demo);
    setSecondsLeft(Math.max(300, TEST_SECONDS - 1480));
    const built = buildListeningDiagnosticReport(LISTENING_TEST, demo, 1480);
    setReport(built);
    setConfirmSubmitOpen(false);
    setMode("summary");
    window.scrollTo({ top: 0 });
  }, []);

  const handleRestartAll = useCallback(() => {
    setAnswers({});
    setFlagged(new Set());
    setSecondsLeft(TEST_SECONDS);
    setReport(null);
    setActivePartId(LISTENING_TEST.parts[0].id);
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
    const next: AnswersMap = { ...answers };
    for (const n of report.wrongNumbers) delete next[n];
    setAnswers(next);
    setReport(null);
    const first = report.wrongNumbers[0] ?? 1;
    const q = LISTENING_Q_BY_NUM[first];
    if (q) setActivePartId(q.partId);
    setSelectedQNum(first);
    setMode("test");
  }, [answers, report]);

  // Review queue & choreography steps
  const reviewQueue = useMemo(() => {
    if (!report) return [];
    if (reviewFilter === "wrong" && report.wrongNumbers.length > 0) return report.wrongNumbers;
    return ALL_LISTENING_QUESTIONS.map((q) => q.number);
  }, [report, reviewFilter]);

  const activeReviewQNum = reviewQueue[reviewQueueIdx] ?? reviewQueue[0];
  const activeReviewQ = activeReviewQNum ? LISTENING_Q_BY_NUM[activeReviewQNum] : undefined;
  const activeReviewResult =
    activeReviewQNum && report ? report.resultsByNum[activeReviewQNum] : undefined;

  const reviewSteps = useMemo(() => {
    if (!activeReviewQ || !activeReviewResult) return [];
    return buildListeningReviewSteps(activeReviewQ, activeReviewResult, TIMESTAMPS);
  }, [activeReviewQ, activeReviewResult]);

  const currentStep =
    mode === "review" ? (reviewSteps[reviewStepIdx] ?? reviewSteps[0] ?? null) : null;

  const startReview = useCallback(
    (filter: "wrong" | "all", startQNum?: number) => {
      if (!report) return;
      const eff = filter === "wrong" && report.wrongNumbers.length === 0 ? "all" : filter;
      const queue = eff === "wrong" ? report.wrongNumbers : ALL_LISTENING_QUESTIONS.map((q) => q.number);
      const targetIdx = startQNum ? Math.max(0, queue.indexOf(startQNum)) : 0;
      const qNum = queue[targetIdx];
      const q = LISTENING_Q_BY_NUM[qNum];
      setReviewFilter(eff);
      setReviewQueueIdx(targetIdx);
      setReviewStepIdx(0);
      setSelectedQNum(qNum);
      if (q) setActivePartId(q.partId);
      setPlaying(true);
      setSpotlightOn(true);
      setMobileReviewTab("questions");
      setMode("review");
      trackEvent("review_start", LISTENING_TEST.id);
    },
    [report],
  );

  // Sync mobile review tab with step focus
  useEffect(() => {
    if (mode !== "review" || !currentStep) return;
    if (currentStep.focus.zoomTarget === "transcript") {
      setMobileReviewTab("source");
    } else if (currentStep.focus.zoomTarget === "question") {
      setMobileReviewTab("questions");
    }
  }, [mode, currentStep]);

  // Auto-switch part & scroll Transcript evidence + Question into view
  useEffect(() => {
    if (mode !== "review" || !activeReviewQ || !currentStep) return;
    if (activePartId !== activeReviewQ.partId) setActivePartId(activeReviewQ.partId);
    const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
    const t = window.setTimeout(() => {
      const evEl = currentStep.focus.transcriptEvId
        ? document.querySelector<HTMLElement>(`[data-ev="${currentStep.focus.transcriptEvId}"]`)
        : null;
      evEl?.scrollIntoView({ behavior, block: "center" });
      document
        .querySelector<HTMLElement>(`[data-q="${currentStep.focus.questionNum}"]`)
        ?.scrollIntoView({ behavior, block: "center" });
    }, 90);
    return () => window.clearTimeout(t);
  }, [mode, activeReviewQ, currentStep, activePartId]);

  const goNextStep = useCallback(() => {
    if (reviewStepIdx < reviewSteps.length - 1) setReviewStepIdx((i) => i + 1);
    else if (reviewQueueIdx < reviewQueue.length - 1) {
      const nextIdx = reviewQueueIdx + 1;
      setReviewQueueIdx(nextIdx);
      setReviewStepIdx(0);
      setSelectedQNum(reviewQueue[nextIdx]);
    } else setPlaying(false);
  }, [reviewStepIdx, reviewSteps.length, reviewQueueIdx, reviewQueue]);

  const goPrevStep = useCallback(() => {
    if (reviewStepIdx > 0) setReviewStepIdx((i) => i - 1);
    else if (reviewQueueIdx > 0) {
      const prevIdx = reviewQueueIdx - 1;
      setReviewQueueIdx(prevIdx);
      setReviewStepIdx(0);
      setSelectedQNum(reviewQueue[prevIdx]);
    }
  }, [reviewStepIdx, reviewQueueIdx, reviewQueue]);

  // Play real English exam clip (only when autoPlayClip !== false) OR VieNeu teacher/peer MP3
  useEffect(() => {
    if (mode !== "review" || !playing || !currentStep) {
      stopAllListeningAudio();
      setClipPlaying(null);
      return;
    }

    let advTimer: number | undefined;
    let stopFn: () => void;

    if (currentStep.audioClip && currentStep.autoPlayClip !== false && !muted) {
      const { audioUrl, start, end } = currentStep.audioClip;
      setClipPlaying({ key: activeReviewQ?.evidenceTurnId ?? "clip", rate: speed });
      stopFn = playExamClip({
        audioUrl,
        startSec: start,
        endSec: end,
        rate: speed,
        onEnd: () => {
          setClipPlaying(null);
          advTimer = window.setTimeout(goNextStep, 550);
        },
        onError: () => setAudioError("Không phát được đoạn băng gốc. Kiểm tra mạng rồi thử lại."),
      });
    } else {
      setClipPlaying(null);
      stopFn = playTeacherVoice({
        audioKey: currentStep.id,
        text: currentStep.say,
        rate: speed,
        muted,
        onEnd: () => {
          advTimer = window.setTimeout(goNextStep, 450);
        },
        onError: () => setAudioError("Không phát được giọng giảng. Kiểm tra mạng rồi thử lại."),
      });
    }

    return () => {
      window.clearTimeout(advTimer);
      stopFn();
      setClipPlaying(null);
    };
  }, [mode, playing, currentStep, speed, muted, goNextStep, activeReviewQ?.evidenceTurnId]);

  // Keyboard shortcuts during review (parity with Reading!)
  useEffect(() => {
    if (mode !== "review") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea, select")) return;
      if (e.key === " ") {
        e.preventDefault();
        setPlaying((p) => {
          if (p) stopAllListeningAudio();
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

  const handleReplayWindow = useCallback(
    (key: string, audioUrl: string, start: number, end: number, rate: number) => {
      setPlaying(false);
      setAudioError(null);
      setClipPlaying({ key, rate });
      playExamClip({
        audioUrl,
        startSec: start,
        endSec: end,
        rate,
        onEnd: () => setClipPlaying(null),
        onError: () => setAudioError("Không phát được đoạn audio này. Thử bấm lại sau."),
      });
    },
    [],
  );

  const handleReplayActiveQClip = useCallback(
    (rate: number) => {
      if (!activeReviewQ) return;
      const part = PART_BY_ID[activeReviewQ.partId];
      const ts = TIMESTAMPS[`q${activeReviewQ.number}`] ?? TIMESTAMPS[activeReviewQ.evidenceTurnId];
      if (!part || !ts) return;
      handleReplayWindow(activeReviewQ.evidenceTurnId, part.audioUrl, ts.start, ts.end, rate);
    },
    [activeReviewQ, handleReplayWindow],
  );

  const handleJump = useCallback(
    (qNum: number, partId: string) => {
      setActivePartId(partId);
      setSelectedQNum(qNum);
      setMobileReviewTab("questions");
      if (mode === "review" && report) {
        const idx = reviewQueue.indexOf(qNum);
        if (idx >= 0) {
          setReviewQueueIdx(idx);
          setReviewStepIdx(0);
          setPlaying(true);
        } else {
          const allQ = ALL_LISTENING_QUESTIONS.map((q) => q.number);
          setReviewFilter("all");
          setReviewQueueIdx(Math.max(0, allQ.indexOf(qNum)));
          setReviewStepIdx(0);
          setPlaying(true);
        }
      } else {
        const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
        window.setTimeout(() => {
          document.querySelector<HTMLElement>(`[data-q="${qNum}"]`)?.scrollIntoView({ behavior, block: "center" });
        }, 60);
      }
    },
    [mode, report, reviewQueue],
  );

  const activeGroups = useMemo(
    () => LISTENING_TEST.groups.filter((g) => g.partId === activePart.id),
    [activePart.id],
  );

  // ---------------- Intro / Headphone Sound Check ----------------
  if (mode === "intro") {
    return (
      <main id="lt-main" className="rt-start">
        <div className="rt-start-card">
          <div className="rt-start-top-link">
            <a href="/ielts-test/" className="rt-link-btn">
              <ArrowLeftIcon size={14} /> Chọn đề khác
            </a>
          </div>
          <div className="rt-start-brand">
            <Logo size={36} />
            <span className="rt-brand-name">UpWind Listening · Anh–Úc–Mỹ</span>
          </div>
          <h1>{LISTENING_TEST.title}</h1>
          <p className="rt-start-sub">{LISTENING_TEST.subtitle}</p>

          <div className="rt-start-stats">
            <div><strong>4</strong><span>Parts</span></div>
            <div><strong>40</strong><span>Câu hỏi</span></div>
            <div><strong>30p</strong><span>Thời gian</span></div>
            <div><strong>Anh·Úc·Mỹ</strong><span>Audio thật</span></div>
          </div>

          <div className="lt-soundcheck-box">
            <div>
              <b>
                <HeadphonesIcon size={16} /> Kiểm tra tai nghe trước khi thi
              </b>
              <p>Bấm nghe thử câu mẫu để chắc chắn âm lượng rõ ràng và dễ chịu.</p>
            </div>
            <button type="button" className={"rt-btn " + (scPlaying ? "ghost" : "primary")} onClick={toggleSoundCheck}>
              {scPlaying ? (
                <>
                  <PauseIcon size={14} /> Dừng thử âm
                </>
              ) : (
                <>
                  <Volume2Icon size={15} /> Nghe thử âm thanh
                </>
              )}
            </button>
          </div>

          {audioError && (
            <div className="uw-audio-error" role="alert">
              <span>{audioError}</span>
              <button type="button" className="rt-mini-btn" onClick={toggleSoundCheck}>
                <RotateCcwIcon size={12} /> Thử lại
              </button>
            </div>
          )}

          <div className="rt-start-features">
            <div>
              <b>1. Thi máy 4 Parts chuẩn</b>
              <p>Audio tách theo từng Part (ẩn Transcript khi thi), chỉnh tốc độ mượt mà không mất vị trí đang nghe.</p>
            </div>
            <div>
              <b>2. Nghe lại đúng 5–10s dẫn chứng</b>
              <p>Nộp xong bấm câu nào là phát lại đúng đoạn băng có đáp án kèm soi sáng trên Transcript (0.85× / 1×).</p>
            </div>
            <div>
              <b>3. Đầy đủ giọng chữa cho cả 40 câu</b>
              <p>Cô Anh Thư chỉ rõ từng bẫy bằng tiếng Việt dễ hiểu — cả câu đúng lẫn câu sai, hỏi thêm hiện ngay trên sân khấu.</p>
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
                  trackEvent("login_open", "listening_start");
                  setLoginModalOpen(true);
                } else {
                  trackEvent("test_start", LISTENING_TEST.id);
                  setMode("test");
                }
              }}
            >
              {answeredCount > 0 ? `Tiếp tục bài làm (${answeredCount}/40)` : "Bắt đầu làm đề (Part 1 → 4)"}
            </button>
            {showDemoTools && (
              <button type="button" className="rt-btn ghost big" onClick={handleRunDemo}>
                <ZapIcon size={16} /> Điền thử bài mẫu (26/40) để nghe chữa ngay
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

          <p className="rt-source-note">{LISTENING_TEST.sourceNote}</p>
        </div>

        <StudentLoginModal
          open={loginModalOpen}
          initialStudent={student}
          onClose={() => setLoginModalOpen(false)}
          onSuccess={(s) => {
            setStudent(s);
            setLoginModalOpen(false);
            trackEvent("login_success", "listening");
            trackEvent("test_start", LISTENING_TEST.id);
            setMode("test");
          }}
        />
      </main>
    );
  }

  // ---------------- Diagnostic Summary ----------------
  if (mode === "summary" && report) {
    return (
      <ListeningDiagnosticSummary
        report={report}
        onStartReview={startReview}
        onRetryWrong={handleRetryWrong}
        onBackToTest={() => setMode("test")}
        onRestartAll={handleRestartAll}
      />
    );
  }

  // ---------------- Test & Review Shell ----------------
  const isReview = mode === "review";
  const timerUrgent = !isReview && secondsLeft < 300;
  const examPct = examDur > 0 ? Math.min(100, (examTime / examDur) * 100) : 0;
  const blankCount = ALL_LISTENING_QUESTIONS.length - answeredCount;

  return (
    <div
      className={
        "rt-shell" +
        (isReview ? " is-review-mode" : "") +
        (isReview ? ` mob-tab-${mobileReviewTab}` : "")
      }
    >
      <a href="#lt-main" className="uw-skip-link">
        Chuyển tới nội dung chính
      </a>
      <span className="uw-sr-only" role="alert">
        {timerNotice}
      </span>

      <audio
        ref={examAudioRef}
        preload="metadata"
        src={import.meta.env.BASE_URL + activePart.audioUrl.replace(/^\//, "")}
        onLoadedMetadata={(e) => setExamDur(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setExamTime(e.currentTarget.currentTime)}
        onEnded={() => setExamPlaying(false)}
        onError={() => {
          setExamPlaying(false);
          setAudioError("Không tải được audio bài nghe. Kiểm tra kết nối mạng rồi bấm Thử lại.");
        }}
      />

      <header className="rt-header">
        <a href="/ielts-test/" className="rt-brand-btn" aria-label="Về danh sách đề thi" title="Về danh sách đề thi">
          <ArrowLeftIcon size={15} className="rt-back-ico" />
          <Logo size={26} />
          <span className="rt-brand-txt">Đề</span>
        </a>

        <h1 className="uw-sr-only">
          {isReview ? "Chữa bài IELTS Listening" : "Thi thử IELTS Listening"}
        </h1>

        <div className="rt-passage-tabs" role="tablist" aria-label="Chọn Part nghe">
          {LISTENING_TEST.parts.map((p) => {
            const nums = partRanges[p.id] ?? [];
            const done = nums.filter((n) => (answers[n] ?? "").trim().length > 0).length;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={p.id === activePartId}
                aria-controls="lt-main"
                className={"rt-ptab" + (p.id === activePartId ? " active" : "")}
                onClick={() => {
                  stopExamClip();
                  setClipPlaying(null);
                  setActivePartId(p.id);
                  transcriptScrollRef.current?.scrollTo({ top: 0 });
                  questionScrollRef.current?.scrollTo({ top: 0 });
                }}
              >
                P{p.number} <small>{done}/{nums.length}</small>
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
                <button type="button" className="rt-btn ghost sm hide-sm" onClick={handleRunDemo}>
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
                  stopAllListeningAudio();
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

      {/* Recoverable audio error banner */}
      {audioError && (
        <div className="uw-audio-error in-shell" role="alert">
          <span>{audioError}</span>
          <button
            type="button"
            className="rt-mini-btn"
            onClick={() => {
              setAudioError(null);
              if (!isReview) toggleExamAudio();
              else handleReplayActiveQClip(1);
            }}
          >
            <RotateCcwIcon size={12} /> Thử lại
          </button>
        </div>
      )}

      {/* Submit confirmation dialog */}
      {confirmSubmitOpen && (
        <div className="uw-confirm-backdrop" role="presentation" onClick={() => setConfirmSubmitOpen(false)}>
          <div
            className="uw-confirm-card"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="lt-confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="lt-confirm-title">Xác nhận nộp bài Listening?</h2>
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
              <button type="button" className="rt-btn primary sm" onClick={performSubmit}>
                Nộp bài ngay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exam Audio Player Bar (Test Mode only) */}
      {!isReview && (
        <div className="lt-exam-bar">
          <button type="button" className="lt-exam-play-btn" onClick={toggleExamAudio}>
            {examPlaying ? (
              <>
                <PauseIcon size={14} /> Tạm dừng
              </>
            ) : (
              <>
                <PlayIcon size={14} /> Phát Part {activePart.number}
              </>
            )}
          </button>
          <div className="lt-exam-meta">
            <b>
              Part {activePart.number}: {activePart.title}
            </b>
            <small>
              {activePart.accentLabel} · {activePart.context}
            </small>
          </div>
          <div className="lt-exam-progress-wrap">
            <span className="lt-time-cur">{formatTimeMMSS(examTime)}</span>
            <input
              type="range"
              min={0}
              max={examDur || 1}
              step={0.1}
              value={examTime}
              onChange={(e) => {
                const t = Number(e.target.value);
                if (examAudioRef.current) examAudioRef.current.currentTime = t;
                setExamTime(t);
              }}
              aria-label="Tua audio bài nghe"
              style={{ "--pct": `${examPct}%` } as CSSProperties}
            />
            <span className="lt-time-dur">{formatTimeMMSS(examDur)}</span>
          </div>
          <button
            type="button"
            className="rt-chip-ctl lt-rate-btn"
            onClick={() => setExamRate((r) => (r === 1 ? 0.85 : r === 0.85 ? 1.15 : 1))}
            aria-label={`Tốc độ nghe ${examRate}x, bấm để đổi`}
            title="Đổi tốc độ nghe (không mất vị trí)"
          >
            {examRate}×
          </button>
          <span className="lt-locked-badge">
            <LockIcon size={12} /> Ẩn Transcript
          </span>
        </div>
      )}

      {/* Top Comic Teacher Stage (Review Mode only) */}
      {isReview && activeReviewQ && activeReviewResult && reviewSteps.length > 0 && (
        <ListeningReviewStage
          question={activeReviewQ}
          result={activeReviewResult}
          steps={reviewSteps}
          stepIdx={reviewStepIdx}
          playing={playing}
          clipIsPlaying={Boolean(clipPlaying)}
          speed={speed}
          muted={muted}
          spotlightOn={spotlightOn}
          queuePos={reviewQueueIdx}
          queueTotal={reviewQueue.length}
          onTogglePlay={() => {
            setPlaying((p) => {
              if (p) stopAllListeningAudio();
              return !p;
            });
          }}
          onPrevStep={goPrevStep}
          onNextStep={goNextStep}
          onCycleSpeed={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
          onToggleMute={() => {
            setMuted((m) => {
              if (!m) stopAllListeningAudio();
              return !m;
            });
          }}
          onToggleSpotlight={() => setSpotlightOn((s) => !s)}
          onReplayQuestionClip={handleReplayActiveQClip}
          onPrevQuestion={() => {
            if (reviewQueueIdx <= 0) return;
            stopAllListeningAudio();
            const prevIdx = reviewQueueIdx - 1;
            setReviewQueueIdx(prevIdx);
            setReviewStepIdx(0);
            setSelectedQNum(reviewQueue[prevIdx]);
            setPlaying(true);
          }}
          onNextQuestion={() => {
            if (reviewQueueIdx >= reviewQueue.length - 1) return;
            stopAllListeningAudio();
            const nextIdx = reviewQueueIdx + 1;
            setReviewQueueIdx(nextIdx);
            setReviewStepIdx(0);
            setSelectedQNum(reviewQueue[nextIdx]);
            setPlaying(true);
          }}
          onPauseForQA={() => {
            stopAllListeningAudio();
            setPlaying(false);
          }}
        />
      )}

      {/* Single-focus Mobile Review Tab Bar (<768px) */}
      {isReview && (
        <div className="uw-mobile-review-tabs" role="tablist" aria-label="Chuyển giữa transcript và câu hỏi">
          <button
            type="button"
            role="tab"
            aria-selected={mobileReviewTab === "source"}
            className={mobileReviewTab === "source" ? "active" : ""}
            onClick={() => setMobileReviewTab("source")}
          >
            <HeadphonesIcon size={14} /> Transcript P{activePart.number}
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

      {/* Main Content */}
      <main
        id="lt-main"
        ref={splitRef}
        className={isReview ? "rt-split lt-split" : "lt-test-single"}
        style={isReview ? ({ "--rt-left": `${splitPct}%` } as CSSProperties) : undefined}
      >
        {isReview && (
          <>
            <TranscriptPane
              part={activePart}
              timestamps={TIMESTAMPS}
              fontScale={fontScale}
              activeEvId={currentStep?.focus.transcriptEvId}
              activeTurnId={currentStep?.focus.transcriptTurnId}
              activeQuestionNum={currentStep?.focus.questionNum}
              zoomActive={currentStep?.focus.zoomTarget === "transcript"}
              clipPlaying={clipPlaying}
              onReplayWindow={handleReplayWindow}
              scrollRef={transcriptScrollRef}
            />
            <div
              className="rt-resizer"
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label="Kéo hoặc dùng phím mũi tên để thay đổi độ rộng transcript"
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
          </>
        )}

        <ListeningQuestionPane
          groups={activeGroups}
          answers={answers}
          flagged={flagged}
          mode={isReview ? "review" : "test"}
          fontScale={fontScale}
          resultsByNum={report?.resultsByNum ?? {}}
          activeQuestionNum={isReview ? activeReviewQNum : selectedQNum}
          revealAnswer={Boolean(currentStep?.focus.revealAnswer)}
          onChangeAnswer={(qNum, val) => setAnswers((prev) => ({ ...prev, [qNum]: val }))}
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
            const q = LISTENING_Q_BY_NUM[qNum];
            if (q) handleJump(qNum, q.partId);
          }}
          scrollRef={questionScrollRef}
        />
      </main>

      <ListeningStageOverlay
        step={currentStep}
        enabled={isReview && spotlightOn}
        splitRef={splitRef}
        transcriptRef={transcriptScrollRef}
        questionRef={questionScrollRef}
      />

      {/* Bottom 1–40 Question Palette */}
      <nav className="rt-palette" aria-label="Điều hướng 40 câu hỏi">
        {isReview && (
          <div className="rt-palette-filter">
            <button
              type="button"
              className={reviewFilter === "wrong" ? "on" : ""}
              onClick={() => startReview("wrong")}
            >
              Chỉ sai
            </button>
            <button
              type="button"
              className={reviewFilter === "all" ? "on" : ""}
              onClick={() => startReview("all")}
            >
              Tất cả
            </button>
          </div>
        )}
        <div className="rt-palette-scroll">
          {LISTENING_TEST.parts.map((p) => (
            <div key={p.id} className={"rt-pal-group" + (p.id === activePartId ? " is-cur" : "")}>
              <span className="rt-pal-label">P{p.number}</span>
              <div className="rt-pal-nums">
                {(partRanges[p.id] ?? []).map((n) => {
                  const hasAns = (answers[n] ?? "").trim().length > 0;
                  const isFlag = flagged.has(n);
                  const res = report?.resultsByNum[n];
                  const isActive = (isReview ? activeReviewQNum : selectedQNum) === n;
                  let cls = "rt-pal-btn";
                  if (isActive) cls += " is-active";
                  const parts = [`Câu ${n}`];
                  if (!isReview) {
                    if (hasAns) {
                      cls += " is-done";
                      parts.push("đã làm");
                    } else parts.push("chưa làm");
                    if (isFlag) {
                      cls += " is-flag";
                      parts.push("đã gắn cờ");
                    }
                  } else if (res) {
                    cls += res.correct ? " is-ok" : res.isBlank ? " is-blank" : " is-bad";
                    if (reviewFilter === "wrong" && res.correct) cls += " is-dim";
                    parts.push(res.correct ? "đúng" : res.isBlank ? "bỏ trống" : "sai");
                  }
                  return (
                    <button
                      key={n}
                      type="button"
                      className={cls}
                      onClick={() => handleJump(n, p.id)}
                      aria-label={parts.join(", ")}
                      aria-current={isActive ? "true" : undefined}
                      title={parts.join(" · ")}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </nav>
    </div>
  );
}
