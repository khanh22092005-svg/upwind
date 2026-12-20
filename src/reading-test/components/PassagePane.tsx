// YouPass-style Reading Passage pane:
//  - Renders clean labeled paragraphs (A, B, C...)
//  - During 'test' mode: evidence spans are completely invisible; students can select text to yellow-highlight
//  - During 'review' mode: active evidence span glows amber with a subtle pill badge, and active paragraph gently zooms!

import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { TargetIcon } from "../../ielts-test/shared/Icons";
import type { Passage, PassageHighlight, PassageSegment } from "../types";

function renderWithUserHighlights(
  text: string,
  paraHighlights: PassageHighlight[],
  onRemove: (id: string) => void,
  keyPrefix: string,
): ReactNode {
  if (!paraHighlights.length) return text;
  // Find non-overlapping matches of student-highlighted phrases inside this segment.
  type Match = { start: number; end: number; hl: PassageHighlight };
  const matches: Match[] = [];
  for (const hl of paraHighlights) {
    if (!hl.text || hl.text.length < 2) continue;
    const idx = text.indexOf(hl.text);
    if (idx >= 0) {
      const end = idx + hl.text.length;
      const overlaps = matches.some((m) => idx < m.end && end > m.start);
      if (!overlaps) matches.push({ start: idx, end, hl });
    }
  }
  if (!matches.length) return text;
  matches.sort((a, b) => a.start - b.start);

  const out: ReactNode[] = [];
  let cursor = 0;
  matches.forEach((m, i) => {
    if (m.start > cursor) {
      out.push(<span key={`${keyPrefix}-t-${i}`}>{text.slice(cursor, m.start)}</span>);
    }
    out.push(
      <mark
        key={`${keyPrefix}-h-${m.hl.id}`}
        className="rt-user-hl"
        title="Bấm để xóa highlight"
        onClick={(e) => {
          e.stopPropagation();
          onRemove(m.hl.id);
        }}
      >
        {text.slice(m.start, m.end)}
      </mark>,
    );
    cursor = m.end;
  });
  if (cursor < text.length) out.push(<span key={`${keyPrefix}-end`}>{text.slice(cursor)}</span>);
  return out;
}

export function PassagePane({
  passage,
  mode,
  fontScale,
  highlights,
  onAddHighlight,
  onRemoveHighlight,
  onClearHighlights,
  activeEvId,
  activeParaId,
  activeQuestionNum,
  zoomActive,
  scrollRef,
}: {
  passage: Passage;
  mode: "test" | "review";
  fontScale: number;
  highlights: PassageHighlight[];
  onAddHighlight: (paraId: string, text: string) => void;
  onRemoveHighlight: (id: string) => void;
  onClearHighlights: (passageId: string) => void;
  activeEvId?: string;
  activeParaId?: string;
  activeQuestionNum?: number;
  zoomActive?: boolean;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const [selectionTip, setSelectionTip] = useState<{
    x: number;
    y: number;
    paraId: string;
    text: string;
  } | null>(null);
  const paneInnerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setSelectionTip(null);
  }, [passage.id, mode]);

  const captureSelection = useCallback(() => {
    if (mode !== "test") return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed) {
      setSelectionTip(null);
      return;
    }
    const text = sel.toString().trim();
    if (text.length < 2 || text.length > 260) {
      setSelectionTip(null);
      return;
    }
    const anchorEl =
      sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode?.parentElement;
    const paraEl = anchorEl?.closest<HTMLElement>("[data-para-id]");
    const paraId = paraEl?.dataset.paraId;
    if (!paraId || !paneInnerRef.current?.contains(paraEl)) {
      setSelectionTip(null);
      return;
    }
    const range = sel.getRangeAt(0);
    const rect = range.getBoundingClientRect();
    setSelectionTip({
      x: Math.max(80, Math.min(window.innerWidth - 80, rect.left + rect.width / 2)),
      y: Math.max(64, rect.top - 10),
      paraId,
      text,
    });
  }, [mode]);

  useEffect(() => {
    if (mode !== "test") return;
    let t: number | undefined;
    const onSelChange = () => {
      window.clearTimeout(t);
      t = window.setTimeout(captureSelection, 240);
    };
    document.addEventListener("selectionchange", onSelChange);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("selectionchange", onSelChange);
    };
  }, [mode, captureSelection]);

  const passageHighlights = highlights.filter((h) => h.paraId.startsWith(`p${passage.number}-`));

  return (
    <section
      className="rt-pane rt-passage-pane"
      ref={scrollRef}
      onMouseUp={captureSelection}
      onTouchEnd={() => window.setTimeout(captureSelection, 180)}
      onScroll={() => selectionTip && setSelectionTip(null)}
      aria-label={`Reading Passage ${passage.number}`}
    >
      <div className="rt-passage-inner" ref={paneInnerRef} style={{ fontSize: `${fontScale}rem` }}>
        <div className="rt-passage-head">
          <div>
            <h2>{passage.title}</h2>
            <p className="rt-passage-meta-line">
              Reading Passage {passage.number} · {passage.topic}
            </p>
            {passage.subtitle && <p className="rt-passage-sub">{passage.subtitle}</p>}
          </div>
          {mode === "test" && passageHighlights.length > 0 && (
            <button
              type="button"
              className="rt-mini-btn"
              onClick={() => onClearHighlights(passage.id)}
              title="Xóa tất cả highlight trong bài đọc này"
            >
              Xóa {passageHighlights.length} highlight
            </button>
          )}
        </div>

        {mode === "test" && (
          <p className="rt-tip-line">
            Mẹo: Bôi đen bất kỳ cụm từ nào trong bài để đánh dấu vàng khi đọc.
          </p>
        )}

        <div className="rt-paragraphs">
          {passage.paragraphs.map((para) => {
            const paraHls = highlights.filter((h) => h.paraId === para.id);
            const isActivePara = mode === "review" && activeParaId === para.id;
            const isZoomed = isActivePara && !!zoomActive;

            return (
              <div
                key={para.id}
                data-para-id={para.id}
                className={
                  "rt-para" +
                  (isActivePara ? " is-active-para" : "") +
                  (isZoomed ? " rt-para-zoomed" : "")
                }
              >
                {para.label && (
                  <span className="rt-para-label" aria-label={`Paragraph ${para.label}`}>
                    {para.label}
                  </span>
                )}
                <p>
                  {para.segments.map((seg: PassageSegment, si: number) => {
                    if (typeof seg === "string") {
                      return (
                        <span key={si}>
                          {renderWithUserHighlights(seg, paraHls, onRemoveHighlight, `${para.id}-${si}`)}
                        </span>
                      );
                    }
                    const isEvActive = mode === "review" && seg.evId === activeEvId;
                    return (
                      <span
                        key={si}
                        data-ev={seg.evId}
                        className={"rt-ev" + (isEvActive ? " is-ev-active" : "")}
                      >
                        {isEvActive && activeQuestionNum && (
                          <span className="rt-ev-pill">
                            <TargetIcon size={11} /> Q{activeQuestionNum}
                          </span>
                        )}
                        {renderWithUserHighlights(
                          seg.text,
                          paraHls,
                          onRemoveHighlight,
                          `${para.id}-${si}`,
                        )}
                      </span>
                    );
                  })}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {selectionTip && mode === "test" && (
        <div
          className="rt-hl-popover"
          style={{ left: `${selectionTip.x}px`, top: `${selectionTip.y}px` }}
        >
          <button
            type="button"
            onClick={() => {
              onAddHighlight(selectionTip.paraId, selectionTip.text);
              window.getSelection()?.removeAllRanges();
              setSelectionTip(null);
            }}
          >
            Highlight vàng
          </button>
        </div>
      )}
    </section>
  );
}
