// YouPass-style 1–40 bottom question navigator strip grouped by Passage 1 / 2 / 3.

import type { AnswersMap, GradedQuestionResult } from "../types";

export function BottomPalette({
  passages,
  passageRanges,
  activePassageId,
  activeQuestionNum,
  answers,
  flagged,
  mode,
  resultsByNum,
  reviewFilter,
  onToggleFilter,
  onJump,
}: {
  passages: { id: string; number: 1 | 2 | 3 }[];
  passageRanges: Record<string, number[]>;
  activePassageId: string;
  activeQuestionNum?: number;
  answers: AnswersMap;
  flagged: Set<number>;
  mode: "test" | "review";
  resultsByNum: Record<number, GradedQuestionResult>;
  reviewFilter: "wrong" | "all";
  onToggleFilter?: (f: "wrong" | "all") => void;
  onJump: (qNum: number, passageId: string) => void;
}) {
  return (
    <nav className="rt-palette" aria-label="Điều hướng 40 câu hỏi">
      {mode === "review" && onToggleFilter && (
        <div className="rt-palette-filter">
          <button
            type="button"
            className={reviewFilter === "wrong" ? "on" : ""}
            onClick={() => onToggleFilter("wrong")}
          >
            Chỉ câu sai
          </button>
          <button
            type="button"
            className={reviewFilter === "all" ? "on" : ""}
            onClick={() => onToggleFilter("all")}
          >
            Tất cả 40
          </button>
        </div>
      )}

      <div className="rt-palette-scroll">
        {passages.map((p) => {
          const nums = passageRanges[p.id] ?? [];
          const isCurPassage = p.id === activePassageId;
          return (
            <div key={p.id} className={"rt-pal-group" + (isCurPassage ? " is-cur" : "")}>
              <span className="rt-pal-label">P{p.number}</span>
              <div className="rt-pal-nums">
                {nums.map((n) => {
                  const val = answers[n];
                  const hasAns =
                    typeof val === "string"
                      ? val.trim().length > 0
                      : Array.isArray(val) && val.length > 0;
                  const res = resultsByNum[n];
                  const isActive = activeQuestionNum === n;
                  const isFlag = flagged.has(n);

                  let cls = "rt-pal-btn";
                  if (isActive) cls += " is-active";
                  if (mode === "test") {
                    if (hasAns) cls += " is-done";
                    if (isFlag) cls += " is-flag";
                  } else if (res) {
                    cls += res.correct ? " is-ok" : res.isBlank ? " is-blank" : " is-bad";
                    if (reviewFilter === "wrong" && res.correct) cls += " is-dim";
                  }

                  const stateParts: string[] = [`Câu ${n}`];
                  if (mode === "test") {
                    if (hasAns) stateParts.push("đã làm");
                    else stateParts.push("chưa làm");
                    if (isFlag) stateParts.push("đã gắn cờ");
                  } else if (res) {
                    stateParts.push(res.correct ? "đúng" : res.isBlank ? "bỏ trống" : "sai");
                  }

                  return (
                    <button
                      key={n}
                      type="button"
                      className={cls}
                      onClick={() => onJump(n, p.id)}
                      aria-label={stateParts.join(", ")}
                      aria-current={isActive ? "true" : undefined}
                      title={stateParts.join(" · ")}
                    >
                      {n}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
