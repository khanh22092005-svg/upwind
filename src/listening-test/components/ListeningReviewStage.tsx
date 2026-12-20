// Top Comic Stage for Listening Review:
//   - Standing Cô Anh Thư (Trúc Ly) gesturing + Minh (Hải Đăng) / Lan (Đoan Trang)
//   - Comic speech bubble showing exact exam audio replay controls
//   - Separate streamlined Function Box with keyboard hints + live-stage "? Hỏi cô" (no chat bubbles!)

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  GaugeIcon,
  HelpCircleIcon,
  PauseIcon,
  PlayIcon,
  RotateCcwIcon,
  TargetIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from "../../ielts-test/shared/Icons";
import { AVATAR_META, AnimatedAvatar } from "../../reading-test/components/AnimatedAvatar";
import type {
  GradedListeningResult,
  ListeningQuestion,
  ListeningReviewStep,
} from "../types";
import {
  hasRecordedVoice,
  playTeacherVoice,
  stopAllListeningAudio,
  stopTeacherVoice,
} from "../utils/audioPlayer";
import { plainListeningTrap } from "../utils/grading";

function RichCaption({ text }: { text: string }): ReactNode {
  const tokens = text.split(/(\*\*[^*]+\*\*|“[^”]+”)/g);
  return tokens.map((tok, i) => {
    if (tok.startsWith("**") && tok.endsWith("**")) return <strong key={i}>{tok.slice(2, -2)}</strong>;
    if (tok.startsWith("“") && tok.endsWith("”")) {
      return (
        <b key={i} className="rt-en">
          {tok}
        </b>
      );
    }
    return <span key={i}>{tok}</span>;
  });
}

export function ListeningReviewStage({
  question,
  result,
  steps,
  stepIdx,
  playing,
  clipIsPlaying,
  speed,
  muted,
  spotlightOn,
  queuePos,
  queueTotal,
  onTogglePlay,
  onPrevStep,
  onNextStep,
  onCycleSpeed,
  onToggleMute,
  onToggleSpotlight,
  onReplayQuestionClip,
  onPrevQuestion,
  onNextQuestion,
  onPauseForQA,
}: {
  question: ListeningQuestion;
  result: GradedListeningResult;
  steps: ListeningReviewStep[];
  stepIdx: number;
  playing: boolean;
  clipIsPlaying: boolean;
  speed: number;
  muted: boolean;
  spotlightOn: boolean;
  queuePos: number;
  queueTotal: number;
  onTogglePlay: () => void;
  onPrevStep: () => void;
  onNextStep: () => void;
  onCycleSpeed: () => void;
  onToggleMute: () => void;
  onToggleSpotlight: () => void;
  onReplayQuestionClip: (rate: number) => void;
  onPrevQuestion: () => void;
  onNextQuestion: () => void;
  onPauseForQA: () => void;
}) {
  const [qaOpen, setQaOpen] = useState(false);
  const [activeQAId, setActiveQAId] = useState<string | null>(null);
  const [qaSpeaking, setQaSpeaking] = useState(false);
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < 768 : false,
  );
  const qaStopRef = useRef<(() => void) | null>(null);

  const stopQASpeech = () => {
    qaStopRef.current?.();
    qaStopRef.current = null;
    setQaSpeaking(false);
  };

  const exitQAMode = () => {
    stopQASpeech();
    stopTeacherVoice();
    setActiveQAId(null);
  };

  useEffect(() => {
    stopQASpeech();
    setActiveQAId(null);
  }, [question.number]);

  useEffect(() => {
    if (!qaOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        stopQASpeech();
        stopTeacherVoice();
        setActiveQAId(null);
        setQaOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [qaOpen]);

  useEffect(() => () => qaStopRef.current?.(), []);

  const step = steps[stepIdx] ?? steps[0];
  if (!step) return null;

  const activeQA = question.studentQA.find((q) => q.id === activeQAId) ?? null;
  const inQAMode = activeQA !== null;
  const isPeer = !inQAMode && step.who !== "teacher";
  const speakerWho = inQAMode ? "teacher" : step.who;
  const meta = AVATAR_META[speakerWho];
  const trap = !inQAMode && step.trapCode ? plainListeningTrap(step.trapCode) : undefined;
  const hasVoice = inQAMode
    ? hasRecordedVoice(activeQA.id)
    : step.audioClip && step.autoPlayClip !== false
      ? true
      : hasRecordedVoice(step.id);

  const selectQA = (id: string) => {
    onPauseForQA();
    stopQASpeech();
    setQaOpen(true);
    setCollapsed(false);
    if (activeQAId === id) {
      setActiveQAId(null);
      return;
    }
    setActiveQAId(id);
    const item = question.studentQA.find((q) => q.id === id);
    if (item && !muted) {
      setQaSpeaking(true);
      qaStopRef.current = playTeacherVoice({
        audioKey: item.id,
        text: item.a,
        rate: speed,
        muted,
        onEnd: () => {
          qaStopRef.current = null;
          setQaSpeaking(false);
        },
      });
    }
  };

  if (collapsed) {
    return (
      <section className="rt-top-stage is-collapsed" aria-label="Lớp chữa bài Listening">
        <div className="rt-top-mini-row">
          <AnimatedAvatar
            who={speakerWho}
            mood={inQAMode ? "smile" : step.mood}
            talking={inQAMode ? qaSpeaking : playing && !clipIsPlaying}
            size={32}
          />
          <span className="rt-dock-qbadge">Câu {question.number}</span>
          <p className="rt-top-mini-text" aria-live="polite">
            <b>{meta.name}:</b> <RichCaption text={inQAMode ? activeQA.a : step.say} />
          </p>
          <div className="rt-top-mini-ctls">
            <button
              type="button"
              className="rt-ctl-btn sm"
              onClick={() => {
                if (inQAMode) exitQAMode();
                else onTogglePlay();
              }}
              aria-label={inQAMode ? "Quay lại bước chữa" : playing ? "Tạm dừng" : "Phát tiếp"}
              title={inQAMode ? "Quay lại bước chữa" : playing ? "Tạm dừng (Space)" : "Phát tiếp (Space)"}
            >
              {inQAMode ? <ArrowLeftIcon size={14} /> : playing ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
            </button>
            <button
              type="button"
              className="rt-chip-ctl"
              onClick={() => onReplayQuestionClip(0.85)}
              aria-label="Nghe chậm dẫn chứng 0.85x"
              title="Nghe chậm 0.85×"
            >
              <RotateCcwIcon size={12} /> 0.85×
            </button>
            <button
              type="button"
              className="rt-chip-ctl"
              onClick={() => setCollapsed(false)}
              aria-label="Mở rộng khung cô giảng"
            >
              Mở <ChevronDownIcon size={13} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rt-top-stage" aria-label="Lớp chữa bài Listening">
      <div className="rt-top-stage-row">
        <div className={"rt-comic-actor" + (isPeer ? " is-listening" : "")}>
          <AnimatedAvatar
            who="teacher"
            variant="standing"
            mood={inQAMode || isPeer ? "smile" : step.mood}
            gesture={step.audioClip ? "point" : "explain"}
            talking={inQAMode ? qaSpeaking : !isPeer && playing && !clipIsPlaying}
            size={isPeer ? 68 : 90}
          />
          <span className="rt-actor-plate teacher">Cô Anh Thư</span>
        </div>

        <div
          className={
            "rt-comic-bubble " +
            (isPeer ? "is-tail-right is-peer" : inQAMode ? "is-tail-left is-qa" : "is-tail-left")
          }
          aria-live="polite"
        >
          {inQAMode ? (
            <>
              <div className="rt-dock-meta-row">
                <span className="rt-qa-live-tag">
                  <HelpCircleIcon size={12} /> Hỏi thêm
                </span>
                <span className="rt-qa-live-q">
                  <RichCaption text={activeQA.q} />
                </span>
                {!muted && !hasVoice && (
                  <span className="rt-silent-pill" title="Câu này hiển thị chữ, chưa có file thu âm">
                    Bản chữ
                  </span>
                )}
                <button type="button" className="rt-back-step-btn" onClick={exitQAMode}>
                  <ArrowLeftIcon size={12} /> Quay lại bước chữa
                </button>
              </div>
              <p className="rt-dock-caption">
                <RichCaption text={activeQA.a} />
              </p>
            </>
          ) : (
            <>
              <div className="rt-dock-meta-row">
                <span className="rt-bubble-speaker" style={{ color: meta.badgeColor }}>
                  {meta.name}
                </span>
                <span className="rt-dock-qbadge">
                  Câu {question.number} · {queuePos + 1}/{queueTotal}
                </span>
                <span className={"rt-dock-status " + (result.correct ? "ok" : "bad")}>
                  {result.correct
                    ? `Đúng: ${result.userAnswer}`
                    : result.isBlank
                      ? "Bỏ trống"
                      : `Bạn chọn: ${result.userAnswer}`}
                </span>
                {trap && (
                  <span className="rt-trap-chip">
                    <AlertTriangleIcon size={12} /> {trap.name}
                  </span>
                )}
                {clipIsPlaying && (
                  <span className="lt-live-clip-pill">
                    <Volume2Icon size={12} /> Đang phát đoạn băng gốc…
                  </span>
                )}
                {!muted && !hasVoice && (
                  <span className="rt-silent-pill" title="Đoạn này hiển thị chữ, chưa có file thu âm">
                    Bản chữ
                  </span>
                )}
                <span className="rt-step-counter">
                  Bước {stepIdx + 1}/{steps.length}
                </span>
              </div>

              <p className="rt-dock-caption">
                <RichCaption text={step.say} />
              </p>

              <div className="lt-bubble-clip-row">
                <button
                  type="button"
                  className="lt-clip-btn"
                  onClick={() => onReplayQuestionClip(1)}
                  aria-label="Nghe lại dẫn chứng ở tốc độ 1x"
                >
                  <RotateCcwIcon size={13} /> Nghe lại (1×)
                </button>
                <button
                  type="button"
                  className="lt-clip-btn slow"
                  onClick={() => onReplayQuestionClip(0.85)}
                  aria-label="Nghe chậm dẫn chứng ở tốc độ 0.85x"
                >
                  <GaugeIcon size={13} /> Nghe chậm (0.85×)
                </button>
                {question.paraphraseMap.length > 0 &&
                  step.focus.revealAnswer &&
                  question.paraphraseMap.map((pm, idx) => (
                    <span key={idx} className="rt-para-chip">
                      <em>“{pm.transcript}”</em> ↔ <b>“{pm.question}”</b>
                    </span>
                  ))}
              </div>
            </>
          )}
        </div>

        {(isPeer || inQAMode) && (
          <div className={"rt-comic-actor is-peer-actor" + (inQAMode ? " is-listening" : "")}>
            <AnimatedAvatar
              who={inQAMode ? "minh" : step.who}
              variant="standing"
              mood={inQAMode ? "thinking" : step.mood}
              gesture="explain"
              flip
              talking={!inQAMode && playing && !clipIsPlaying}
              size={inQAMode ? 74 : 86}
            />
            <span
              className="rt-actor-plate"
              style={{
                background: AVATAR_META[inQAMode ? "minh" : step.who].badgeBg,
                color: AVATAR_META[inQAMode ? "minh" : step.who].badgeColor,
                borderColor: AVATAR_META[inQAMode ? "minh" : step.who].ring,
              }}
            >
              {AVATAR_META[inQAMode ? "minh" : step.who].name}
            </span>
          </div>
        )}

        <div className="rt-func-box" role="toolbar" aria-label="Điều khiển chữa bài">
          <div className="rt-func-row">
            <button
              type="button"
              className="rt-ctl-btn"
              onClick={() => {
                exitQAMode();
                onPrevStep();
              }}
              aria-label="Bước trước (Mũi tên trái)"
              title="Bước trước (←)"
            >
              <ChevronLeftIcon size={17} />
            </button>
            <button
              type="button"
              className="rt-ctl-btn main"
              onClick={() => {
                if (inQAMode) exitQAMode();
                onTogglePlay();
              }}
              aria-label={playing && !inQAMode ? "Tạm dừng (Space)" : "Phát tiếp (Space)"}
              title={playing && !inQAMode ? "Tạm dừng (Space)" : "Phát tiếp (Space)"}
            >
              {playing && !inQAMode ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
            </button>
            <button
              type="button"
              className="rt-ctl-btn"
              onClick={() => {
                exitQAMode();
                onNextStep();
              }}
              aria-label="Bước tiếp (Mũi tên phải)"
              title="Bước tiếp (→)"
            >
              <ChevronRightIcon size={17} />
            </button>
            <button
              type="button"
              className={"rt-chip-ctl qa" + (qaOpen ? " on" : "")}
              onClick={() => {
                if (qaOpen) {
                  exitQAMode();
                  setQaOpen(false);
                } else {
                  stopAllListeningAudio();
                  onPauseForQA();
                  setQaOpen(true);
                }
              }}
              aria-expanded={qaOpen}
              aria-label={`Hỏi cô (${question.studentQA.length} gợi ý)`}
            >
              <HelpCircleIcon size={13} /> Hỏi cô ({question.studentQA.length})
            </button>
          </div>
          <div className="rt-func-row rt-func-secondary">
            <button
              type="button"
              className="rt-chip-ctl"
              onClick={() => {
                exitQAMode();
                onPrevQuestion();
              }}
              disabled={queuePos <= 0}
              aria-label="Câu trước"
              title="Câu trước"
            >
              <ArrowLeftIcon size={12} /> Câu
            </button>
            <button
              type="button"
              className="rt-chip-ctl"
              onClick={() => {
                exitQAMode();
                onNextQuestion();
              }}
              disabled={queuePos >= queueTotal - 1}
              aria-label="Câu tiếp"
              title="Câu tiếp"
            >
              Câu <ArrowRightIcon size={12} />
            </button>
            <button
              type="button"
              className={"rt-chip-ctl" + (!muted ? " on" : "")}
              onClick={() => {
                if (!muted) stopQASpeech();
                onToggleMute();
              }}
              aria-pressed={!muted}
              aria-label={muted ? "Bật tiếng giảng" : "Tắt tiếng giảng"}
              title={muted ? "Bật tiếng giảng" : "Tắt tiếng giảng"}
            >
              {muted ? <VolumeXIcon size={13} /> : <Volume2Icon size={13} />}
            </button>
            <button
              type="button"
              className={"rt-chip-ctl" + (spotlightOn ? " on" : "")}
              onClick={onToggleSpotlight}
              aria-pressed={spotlightOn}
              aria-label={spotlightOn ? "Tắt làm mờ nền xung quanh" : "Bật làm mờ nền xung quanh"}
              title="Làm mờ nền để tập trung vào câu đang chữa"
            >
              <TargetIcon size={13} />
            </button>
            <button
              type="button"
              className="rt-chip-ctl"
              onClick={onCycleSpeed}
              aria-label={`Tốc độ ${speed}x, bấm để đổi`}
              title="Đổi tốc độ đọc"
            >
              {speed}×
            </button>
            <button
              type="button"
              className="rt-chip-ctl ghost"
              onClick={() => setCollapsed(true)}
              aria-label="Thu gọn khung cô giảng"
              title="Thu gọn"
            >
              <ChevronUpIcon size={14} />
            </button>
          </div>
        </div>
      </div>

      {qaOpen && (
        <div className="rt-qa-picker">
          <span className="rt-qa-picker-label">Chọn câu hỏi (Esc để đóng):</span>
          <div className="rt-qa-chips">
            {question.studentQA.map((item) => (
              <button
                key={item.id}
                type="button"
                className={"rt-qa-chip" + (item.id === activeQAId ? " on" : "")}
                onClick={() => selectQA(item.id)}
              >
                <span className="rt-qa-tag">{item.tag}</span>
                <span>{item.q}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="rt-mini-btn"
            onClick={() => {
              exitQAMode();
              setQaOpen(false);
            }}
            aria-label="Đóng câu hỏi gợi ý"
          >
            Đóng <XIcon size={12} />
          </button>
        </div>
      )}
    </section>
  );
}
