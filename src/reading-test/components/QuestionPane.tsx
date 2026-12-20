// YouPass-style Questions pane with all official IELTS Academic question formats:
//   - Matching Headings / Matching Information / Matching Features (shared option bank + crisp selector)
//   - T/F/NG & Y/N/NG radio pills
//   - Multiple Choice (A–D)
//   - Summary Completion & Note Completion (inline blanks inside a clean card)
//   - Short Answer (text inputs with word-limit indicator)
//
// In 'review' mode, highlights wrong picked option in red ("Bạn chọn") and reveals green ("Đáp án đúng").

import { Fragment, type ReactNode, type RefObject } from "react";
import {
  AlertTriangleIcon,
  CheckIcon,
  FlagIcon,
  XIcon,
} from "../../ielts-test/shared/Icons";
import { plainTrapInfo } from "../utils/grading";
import type {
  AnswersMap,
  GradedQuestionResult,
  QuestionGroup,
  ReadingQuestion,
} from "../types";

function renderSummaryLine(
  line: string,
  questionsByNum: Record<number, ReadingQuestion>,
  answers: AnswersMap,
  mode: "test" | "review",
  resultsByNum: Record<number, GradedQuestionResult>,
  activeQuestionNum: number | undefined,
  revealAnswer: boolean,
  onChangeAnswer: (qNum: number, val: string) => void,
  onSelectQuestion: (qNum: number) => void,
): ReactNode {
  const parts = line.split(/(\{\{\d+\}\})/g);
  return parts.map((part, idx) => {
    const m = part.match(/^\{\{(\d+)\}\}$/);
    if (!m) return <Fragment key={idx}>{part}</Fragment>;
    const qNum = Number(m[1]);
    const q = questionsByNum[qNum];
    if (!q) return part;
    const val = typeof answers[qNum] === "string" ? (answers[qNum] as string) : "";
    const res = resultsByNum[qNum];
    const isActive = mode === "review" && activeQuestionNum === qNum;
    const isWrong = mode === "review" && res && !res.correct;
    const isRight = mode === "review" && res && res.correct;
    return (
      <span
        key={qNum}
        data-q={qNum}
        className={
          "rt-inline-blank" +
          (isActive ? " is-active-q" : "") +
          (isWrong ? " is-wrong-q" : "") +
          (isRight ? " is-right-q" : "")
        }
        onClick={() => onSelectQuestion(qNum)}
      >
        <span className="rt-blank-num">{qNum}</span>
        <input
          type="text"
          data-input={qNum}
          value={val}
          disabled={mode === "review"}
          placeholder={q.maxWords === 1 ? "1 từ..." : `≤ ${q.maxWords ?? 2} từ...`}
          onChange={(e) => onChangeAnswer(qNum, e.target.value)}
          aria-label={`Question ${qNum}`}
        />
        {mode === "review" && revealAnswer && isWrong && (
          <span className="rt-inline-fix">→ {res.expectedDisplay}</span>
        )}
      </span>
    );
  });
}

export function QuestionPane({
  groups,
  answers,
  flagged,
  mode,
  fontScale,
  resultsByNum,
  activeQuestionNum,
  revealAnswer,
  onChangeAnswer,
  onToggleFlag,
  onSelectQuestion,
  onJumpToReviewQ,
  scrollRef,
}: {
  groups: QuestionGroup[];
  answers: AnswersMap;
  flagged: Set<number>;
  mode: "test" | "review";
  fontScale: number;
  resultsByNum: Record<number, GradedQuestionResult>;
  activeQuestionNum?: number;
  revealAnswer: boolean;
  onChangeAnswer: (qNum: number, val: string) => void;
  onToggleFlag: (qNum: number) => void;
  onSelectQuestion: (qNum: number) => void;
  onJumpToReviewQ?: (qNum: number) => void;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <section
      className="rt-pane rt-question-pane"
      ref={scrollRef}
      aria-label="IELTS Reading Questions"
    >
      <div className="rt-questions-inner" style={{ fontSize: `${fontScale * 0.96}rem` }}>
        {groups.map((group) => {
          const isInlineGroup =
            (group.type === "summary-completion" || group.type === "note-completion") &&
            group.summaryLines &&
            group.summaryLines.length > 0;
          const qByNum = Object.fromEntries(group.questions.map((q) => [q.number, q]));

          return (
            <div key={group.id} className="rt-group-card">
              <div className="rt-group-head">
                <span className="rt-group-range">{group.rangeLabel}</span>
                <h3>{group.title}</h3>
              </div>
              <p className="rt-group-instr">{group.instruction}</p>

              {/* Shared option bank (Headings / Researchers) */}
              {group.sharedOptions && group.sharedOptions.length > 0 && (
                <div className="rt-option-bank">
                  <b>
                    {group.type === "matching-headings"
                      ? "List of Headings"
                      : group.type === "matching-features"
                        ? "List of Researchers"
                        : "Paragraphs"}
                  </b>
                  <ul>
                    {group.sharedOptions.map((opt) => (
                      <li key={opt.value}>{opt.label}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Summary / Notes inline card */}
              {isInlineGroup && (
                <div className="rt-summary-box">
                  {group.summaryTitle && <h4>{group.summaryTitle}</h4>}
                  <div className="rt-summary-lines">
                    {group.summaryLines!.map((line, i) => (
                      <p key={i}>
                        {renderSummaryLine(
                          line,
                          qByNum,
                          answers,
                          mode,
                          resultsByNum,
                          activeQuestionNum,
                          revealAnswer,
                          onChangeAnswer,
                          (n) => {
                            onSelectQuestion(n);
                            if (mode === "review") onJumpToReviewQ?.(n);
                          },
                        )}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Per-question cards */}
              <div className="rt-q-list">
                {group.questions.map((q) => {
                  const val = typeof answers[q.number] === "string" ? (answers[q.number] as string) : "";
                  const res = resultsByNum[q.number];
                  const isActive = mode === "review" && activeQuestionNum === q.number;
                  const isFlagged = flagged.has(q.number);
                  const trap = res && !res.correct ? plainTrapInfo(res.trapCode ?? q.trapCode) : undefined;
                  const showReveal = mode === "review" && isActive ? revealAnswer : mode === "review";

                  return (
                    <article
                      key={q.number}
                      data-q={q.number}
                      className={
                        "rt-q-card" +
                        (isActive ? " is-active-q" : "") +
                        (mode === "review" && res
                          ? res.correct
                            ? " is-correct"
                            : " is-wrong"
                          : "")
                      }
                      onClick={() => {
                        onSelectQuestion(q.number);
                        if (mode === "review") onJumpToReviewQ?.(q.number);
                      }}
                    >
                      <div className="rt-q-top">
                        <span className="rt-q-num">{q.number}</span>
                        <p className="rt-q-prompt">{q.prompt}</p>
                        {mode === "test" ? (
                          <button
                            type="button"
                            className={"rt-flag-btn" + (isFlagged ? " on" : "")}
                            aria-label={isFlagged ? "Bỏ đánh dấu câu này" : "Đánh dấu xem lại"}
                            aria-pressed={isFlagged}
                            title={isFlagged ? "Đã đánh dấu xem lại" : "Đánh dấu xem lại"}
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFlag(q.number);
                            }}
                          >
                            <FlagIcon filled={isFlagged} size={15} />
                          </button>
                        ) : (
                          res && (
                            <span
                              className={
                                "rt-status-pill " +
                                (res.correct ? "ok" : res.isBlank ? "blank" : "bad")
                              }
                            >
                              {res.correct ? (
                                <>
                                  <CheckIcon size={11} /> Đúng
                                </>
                              ) : res.isBlank ? (
                                "Bỏ trống"
                              ) : (
                                <>
                                  <XIcon size={11} /> Sai
                                </>
                              )}
                            </span>
                          )
                        )}
                      </div>

                      {/* Choice / Radio / Pill questions */}
                      {(q.type === "tfng" || q.type === "ynng" || q.type === "mcq") && q.options && (
                        <div
                          role="radiogroup"
                          aria-label={`Đáp án cho câu ${q.number}`}
                          className={
                            q.type === "mcq" ? "rt-opts-col" : "rt-opts-row"
                          }
                        >
                          {q.options.map((opt) => {
                            const selected = val === opt.value;
                            const isCorrectOpt = q.answer.includes(opt.value);
                            const showWrongPick = mode === "review" && selected && !isCorrectOpt;
                            const showCorrectOpt = mode === "review" && showReveal && isCorrectOpt;

                            return (
                              <button
                                key={opt.value}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                data-opt={`${q.number}-${opt.value}`}
                                disabled={mode === "review"}
                                className={
                                  "rt-opt" +
                                  (mode === "test" && selected ? " is-selected" : "") +
                                  (showWrongPick ? " is-opt-wrong" : "") +
                                  (showCorrectOpt ? " is-opt-correct" : "")
                                }
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onChangeAnswer(q.number, opt.value);
                                  onSelectQuestion(q.number);
                                }}
                              >
                                {q.type === "mcq" && <span className="rt-opt-letter">{opt.value}</span>}
                                <span className="rt-opt-label">{opt.label}</span>
                                {showWrongPick && <em className="rt-opt-tag bad">Bạn chọn</em>}
                                {showCorrectOpt && <em className="rt-opt-tag ok">Đáp án đúng</em>}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Matching Headings / Info / Features pill buttons */}
                      {(q.type === "matching-headings" ||
                        q.type === "matching-info" ||
                        q.type === "matching-features") &&
                        q.options && (
                          <div
                            className="rt-match-grid"
                            role="radiogroup"
                            aria-label={`Chọn mục khớp cho câu ${q.number}`}
                          >
                            {q.options.map((opt) => {
                              const selected = val === opt.value;
                              const isCorrectOpt = q.answer.includes(opt.value);
                              const showWrongPick = mode === "review" && selected && !isCorrectOpt;
                              const showCorrectOpt = mode === "review" && showReveal && isCorrectOpt;

                              return (
                                <button
                                  key={opt.value}
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  data-opt={`${q.number}-${opt.value}`}
                                  disabled={mode === "review"}
                                  title={opt.label}
                                  aria-label={`${opt.value}: ${opt.label}`}
                                  className={
                                    "rt-match-pill" +
                                    (mode === "test" && selected ? " is-selected" : "") +
                                    (showWrongPick ? " is-opt-wrong" : "") +
                                    (showCorrectOpt ? " is-opt-correct" : "")
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onChangeAnswer(q.number, opt.value);
                                    onSelectQuestion(q.number);
                                  }}
                                >
                                  {opt.value}
                                </button>
                              );
                            })}
                          </div>
                        )}

                      {/* Short-answer standalone input */}
                      {q.type === "fill-blank" && (
                        <div className="rt-short-wrap">
                          <input
                            type="text"
                            data-input={q.number}
                            aria-label={`Đáp án câu ${q.number}`}
                            className={
                              "rt-short-input" +
                              (mode === "review" && res
                                ? res.correct
                                  ? " is-opt-correct"
                                  : " is-opt-wrong"
                                : "")
                            }
                            value={val}
                            disabled={mode === "review"}
                            placeholder={`Nhập tối đa ${q.maxWords ?? 3} từ...`}
                            onChange={(e) => onChangeAnswer(q.number, e.target.value)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          {mode === "test" && val.trim().length > 0 && (() => {
                            const wc = val.trim().split(/\s+/).length;
                            const max = q.maxWords ?? 3;
                            return (
                              <span className={"rt-wc-hint" + (wc > max ? " is-over" : "")}>
                                {wc}/{max} từ
                              </span>
                            );
                          })()}
                        </div>
                      )}

                      {/* Review-mode concise feedback strip under each card */}
                      {mode === "review" && res && (
                        <div className="rt-q-review-meta">
                          {!res.correct && trap && (
                            <span className="rt-trap-chip">
                              <AlertTriangleIcon size={12} /> {trap.name}
                            </span>
                          )}
                          {showReveal && !res.correct && (
                            <span className="rt-ans-chip">
                              Đáp án đúng: <b>{res.expectedDisplay}</b>
                            </span>
                          )}
                          {res.hint && <span className="rt-hint-chip">{res.hint}</span>}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
