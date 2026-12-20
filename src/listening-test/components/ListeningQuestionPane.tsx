// Listening Questions pane supporting Form Completion, Note Completion, Multiple Choice, and Matching.
// Full-width comfortable layout in 'test' mode; right split pane in 'review' mode.

import { Fragment, type ReactNode, type RefObject } from "react";
import {
  AlertTriangleIcon,
  CheckIcon,
  FlagIcon,
  XIcon,
} from "../../ielts-test/shared/Icons";
import type {
  AnswersMap,
  GradedListeningResult,
  ListeningGroup,
  ListeningQuestion,
} from "../types";
import { plainListeningTrap } from "../utils/grading";

function renderNoteLine(
  line: string,
  qByNum: Record<number, ListeningQuestion>,
  answers: AnswersMap,
  mode: "test" | "review",
  resultsByNum: Record<number, GradedListeningResult>,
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
    const q = qByNum[qNum];
    if (!q) return part;
    const val = answers[qNum] ?? "";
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
          placeholder={q.maxWords === 1 ? "1 từ..." : "điền đáp án..."}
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

export function ListeningQuestionPane({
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
  groups: ListeningGroup[];
  answers: AnswersMap;
  flagged: Set<number>;
  mode: "test" | "review";
  fontScale: number;
  resultsByNum: Record<number, GradedListeningResult>;
  activeQuestionNum?: number;
  revealAnswer: boolean;
  onChangeAnswer: (qNum: number, val: string) => void;
  onToggleFlag: (qNum: number) => void;
  onSelectQuestion: (qNum: number) => void;
  onJumpToReviewQ?: (qNum: number) => void;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <section className="lt-pane lt-question-pane" ref={scrollRef} aria-label="IELTS Listening Questions">
      <div
        className={"lt-questions-inner" + (mode === "test" ? " is-wide" : "")}
        style={{ fontSize: `${fontScale * 0.96}rem` }}
      >
        {groups.map((group) => {
          const isNotes =
            (group.type === "form-completion" || group.type === "note-completion") &&
            Boolean(group.notesLines?.length);
          const qByNum = Object.fromEntries(group.questions.map((q) => [q.number, q]));

          return (
            <div key={group.id} className="rt-group-card">
              <div className="rt-group-head">
                <span className="rt-group-range">{group.rangeLabel}</span>
                <h3>{group.title}</h3>
              </div>
              <p className="rt-group-instr">{group.instruction}</p>

              {group.sharedOptions && group.sharedOptions.length > 0 && (
                <div className="rt-option-bank">
                  <b>Options</b>
                  <ul>
                    {group.sharedOptions.map((opt) => (
                      <li key={opt.value}>{opt.label}</li>
                    ))}
                  </ul>
                </div>
              )}

              {isNotes && (
                <div className="rt-summary-box">
                  {group.notesTitle && <h4>{group.notesTitle}</h4>}
                  <div className="rt-summary-lines">
                    {group.notesLines!.map((line, i) => (
                      <p key={i}>
                        {renderNoteLine(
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

              {/* During review mode (or MCQ/Matching in test mode), show individual question cards */}
              <div className="rt-q-list">
                {group.questions.map((q) => {
                  const val = answers[q.number] ?? "";
                  const res = resultsByNum[q.number];
                  const isActive = mode === "review" && activeQuestionNum === q.number;
                  const isFlagged = flagged.has(q.number);
                  const trap =
                    res && !res.correct ? plainListeningTrap(res.trapCode ?? q.trapCode) : undefined;
                  const showReveal =
                    mode === "review" && isActive ? revealAnswer : mode === "review";

                  // In test mode for Form/Notes, students already type cleanly inside the form above;
                  // show compact clickable status row only in review mode (or for MCQ/Matching always).
                  if (mode === "test" && isNotes) return null;

                  return (
                    <article
                      key={q.number}
                      data-q={q.number}
                      className={
                        "rt-q-card" +
                        (isActive ? " is-active-q" : "") +
                        (mode === "review" && res ? (res.correct ? " is-correct" : " is-wrong") : "")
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
                            aria-label={isFlagged ? `Bỏ đánh dấu câu ${q.number}` : `Đánh dấu xem lại câu ${q.number}`}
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

                      {q.type === "mcq" && q.options && (
                        <div
                          className="rt-opts-col"
                          role="radiogroup"
                          aria-label={`Đáp án cho câu ${q.number}`}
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
                                <span className="rt-opt-letter">{opt.value}</span>
                                <span className="rt-opt-label">{opt.label}</span>
                                {showWrongPick && <em className="rt-opt-tag bad">Bạn chọn</em>}
                                {showCorrectOpt && <em className="rt-opt-tag ok">Đáp án đúng</em>}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {q.type === "matching" && q.options && (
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
