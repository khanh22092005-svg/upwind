// In-page OpenMAIC choreography overlay (NO separate slides!):
// Scoped strictly to the .rt-split container below the Top Comic Teacher Stage
// so the header, comic stage, function box, and bottom 1–40 palette ALWAYS stay bright & clickable.

import { useEffect, useState, type RefObject } from "react";
import type { ReviewStep } from "../types";

interface BoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

function getRect(selector: string, bounds: DOMRect, pad = 6): BoxRect | null {
  const el = document.querySelector<HTMLElement>(selector);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  if (r.bottom < bounds.top + 8 || r.top > bounds.bottom - 8) return null;
  const top = Math.max(bounds.top + 4, r.top - pad);
  const bottom = Math.min(bounds.bottom - 4, r.bottom + pad);
  const left = Math.max(bounds.left + 4, r.left - pad);
  const right = Math.min(bounds.right - 4, r.right + pad);
  if (bottom <= top || right <= left) return null;
  return {
    x: left - bounds.left,
    y: top - bounds.top,
    w: right - left,
    h: bottom - top,
  };
}

export function PageStageOverlay({
  step,
  enabled,
  splitRef,
  passageRef,
  questionRef,
}: {
  step: ReviewStep | null;
  enabled: boolean;
  splitRef: RefObject<HTMLElement | null>;
  passageRef: RefObject<HTMLDivElement | null>;
  questionRef: RefObject<HTMLDivElement | null>;
}) {
  const [cutouts, setCutouts] = useState<BoxRect[]>([]);
  const [laser, setLaser] = useState<{ x: number; y: number; label: string; flipTag: boolean } | null>(null);
  const [bounds, setBounds] = useState<{ left: number; top: number; width: number; height: number } | null>(null);

  useEffect(() => {
    if (!enabled || !step) {
      setCutouts([]);
      setLaser(null);
      setBounds(null);
      return;
    }

    let raf = 0;
    const measure = () => {
      const splitEl = splitRef.current;
      if (!splitEl) return;
      const b = splitEl.getBoundingClientRect();
      setBounds({ left: b.left, top: b.top, width: b.width, height: b.height });
      const { focus } = step;

      const evRect = focus.passageEvId ? getRect(`[data-ev="${focus.passageEvId}"]`, b, 8) : null;
      const qRect = getRect(`[data-q="${focus.questionNum}"]`, b, 6);
      const wrongRect = focus.wrongOptionKey
        ? getRect(`[data-opt="${focus.questionNum}-${focus.wrongOptionKey}"]`, b, 5)
        : null;
      const correctRect = focus.correctOptionKey
        ? getRect(`[data-opt="${focus.questionNum}-${focus.correctOptionKey}"]`, b, 5)
        : null;

      const nextCutouts: BoxRect[] = [];
      if (evRect) nextCutouts.push(evRect);
      if (qRect) nextCutouts.push(qRect);
      setCutouts(nextCutouts);

      const placeTopRight = (rect: BoxRect, label: string) => {
        const x = Math.max(12, Math.min(b.width - 10, rect.x + rect.w));
        const y = Math.max(28, Math.min(b.height - 12, rect.y));
        return { x, y, label, flipTag: x < 130 };
      };

      if (focus.laserTarget === "evidence" && evRect) {
        setLaser(placeTopRight(evRect, `Dẫn chứng Q${focus.questionNum}`));
      } else if (focus.laserTarget === "wrong-option" && wrongRect) {
        setLaser(placeTopRight(wrongRect, "Bạn chọn"));
      } else if (focus.laserTarget === "correct-option" && correctRect) {
        setLaser(placeTopRight(correctRect, "Đáp án đúng"));
      } else if (qRect) {
        setLaser(placeTopRight(qRect, `Câu ${focus.questionNum}`));
      } else {
        setLaser(null);
      }
    };

    const schedule = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(measure);
    };

    schedule();
    const t1 = window.setTimeout(schedule, 200);
    const t2 = window.setTimeout(schedule, 500);

    const pEl = passageRef.current;
    const qEl = questionRef.current;
    const sEl = splitRef.current;
    pEl?.addEventListener("scroll", schedule, { passive: true });
    qEl?.addEventListener("scroll", schedule, { passive: true });
    sEl?.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    const ro = new ResizeObserver(schedule);
    if (sEl) ro.observe(sEl);
    if (pEl) ro.observe(pEl);
    if (qEl) ro.observe(qEl);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      pEl?.removeEventListener("scroll", schedule);
      qEl?.removeEventListener("scroll", schedule);
      sEl?.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      ro.disconnect();
    };
  }, [step, enabled, splitRef, passageRef, questionRef]);

  if (!enabled || !step || !bounds || bounds.width === 0 || bounds.height === 0) return null;

  return (
    <div
      className="rt-stage-overlay"
      style={{
        left: `${bounds.left}px`,
        top: `${bounds.top}px`,
        width: `${bounds.width}px`,
        height: `${bounds.height}px`,
      }}
      aria-hidden="true"
    >
      {cutouts.length > 0 && (
        <svg className="rt-spotlight-svg" width={bounds.width} height={bounds.height}>
          <defs>
            <mask id="rt-spotlight-mask">
              <rect x="0" y="0" width={bounds.width} height={bounds.height} fill="white" />
              {cutouts.map((c, idx) => (
                <rect key={idx} x={c.x} y={c.y} width={c.w} height={c.h} rx="12" fill="black" />
              ))}
            </mask>
          </defs>
          <rect
            x="0"
            y="0"
            width={bounds.width}
            height={bounds.height}
            fill="rgba(12, 26, 48, 0.28)"
            mask="url(#rt-spotlight-mask)"
          />
          {cutouts.map((c, idx) => (
            <rect
              key={`ring-${idx}`}
              x={c.x}
              y={c.y}
              width={c.w}
              height={c.h}
              rx="12"
              fill="none"
              stroke={idx === 0 && step.focus.passageEvId ? "#c2410c" : "#004b9b"}
              strokeWidth="2.5"
              opacity="0.78"
            />
          ))}
        </svg>
      )}

      {laser && (
        <div
          className="rt-laser"
          style={{ transform: `translate(${laser.x}px, ${laser.y}px)` }}
        >
          <span className="rt-laser-dot" />
          <span className="rt-laser-ring" />
          <span className={"rt-laser-tag" + (laser.flipTag ? " is-tag-right" : "")}>{laser.label}</span>
        </div>
      )}
    </div>
  );
}
