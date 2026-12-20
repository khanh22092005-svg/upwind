// Post-submit Listening Diagnostic Report with plain-Vietnamese trap labels (no raw codes).

import { useState } from "react";
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  PlayIcon,
} from "../../ielts-test/shared/Icons";
import { AnimatedAvatar } from "../../reading-test/components/AnimatedAvatar";
import type { ListeningDiagnosticReport } from "../types";
import { formatTimeMMSS } from "../utils/audioPlayer";

export function ListeningDiagnosticSummary({
  report,
  onStartReview,
  onRetryWrong,
  onBackToTest,
  onRestartAll,
}: {
  report: ListeningDiagnosticReport;
  onStartReview: (filter: "wrong" | "all", startQNum?: number) => void;
  onRetryWrong: () => void;
  onBackToTest: () => void;
  onRestartAll: () => void;
}) {
  const [confirmReset, setConfirmReset] = useState(false);
  const wrongCount = report.wrongNumbers.length;

  return (
    <main id="lt-main" className="rt-summary-page">
      <div className="rt-summary-card">
        <div className="rt-summary-hero">
          <div className="rt-band-badge">
            <span>IELTS Band</span>
            <strong>{report.band.toFixed(1)}</strong>
            <small>{report.bandLabel}</small>
          </div>
          <div className="rt-summary-hero-info">
            <h1>
              Bạn đạt {report.score}/{report.total} câu đúng
            </h1>
            <p className="rt-summary-meta">
              IELTS Listening · Thời gian làm: <b>{formatTimeMMSS(report.timeSpentSeconds)}</b> · Sai:{" "}
              <b className="rt-bad-txt">{wrongCount - report.blankNumbers.length}</b> · Bỏ trống:{" "}
              <b>{report.blankNumbers.length}</b>
            </p>
            <div className="rt-teacher-note">
              <AnimatedAvatar who="teacher" mood={wrongCount <= 5 ? "smile" : "neutral"} size={60} animate={false} />
              <p>{report.teacherNote}</p>
            </div>
          </div>
        </div>

        <div className="rt-summary-cta-row">
          {wrongCount > 0 ? (
            <button
              type="button"
              className="rt-btn primary big"
              onClick={() => onStartReview("wrong")}
            >
              <PlayIcon size={15} /> Cô Anh Thư chữa {wrongCount} câu sai + Nghe lại dẫn chứng
            </button>
          ) : (
            <button
              type="button"
              className="rt-btn primary big"
              onClick={() => onStartReview("all")}
            >
              <PlayIcon size={15} /> Xem lại cả 40 câu kèm Transcript
            </button>
          )}
          <button type="button" className="rt-btn ghost" onClick={() => onStartReview("all")}>
            Chữa tất cả 40 câu
          </button>
          {wrongCount > 0 && (
            <button type="button" className="rt-btn ghost" onClick={onRetryWrong}>
              Làm lại {wrongCount} câu sai
            </button>
          )}
        </div>

        <div className="rt-breakdown-grid">
          <section className="rt-bk-box">
            <h2>Kết quả theo Part</h2>
            <div className="rt-bars">
              {report.byPart.map((bp) => {
                const pct = bp.total ? Math.round((bp.correct / bp.total) * 100) : 0;
                return (
                  <div key={bp.partId} className="rt-bar-item">
                    <div className="rt-bar-top">
                      <span>
                        <b>Part {bp.number}.</b> {bp.title}
                      </span>
                      <b>
                        {bp.correct}/{bp.total}
                      </b>
                    </div>
                    <div
                      className="rt-bar-track"
                      role="progressbar"
                      aria-label={`Part ${bp.number}: ${bp.correct} trên ${bp.total} câu đúng`}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <i
                        style={{
                          width: `${pct}%`,
                          background: pct >= 75 ? "#137343" : pct >= 50 ? "#004b9b" : "#c2410c",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="rt-bk-box">
            <h2>Kết quả theo dạng câu hỏi</h2>
            <div className="rt-bars">
              {report.byType.map((bt) => {
                const pct = bt.total ? Math.round((bt.correct / bt.total) * 100) : 0;
                return (
                  <div key={bt.type} className="rt-bar-item">
                    <div className="rt-bar-top">
                      <span>{bt.label}</span>
                      <b>
                        {bt.correct}/{bt.total}
                      </b>
                    </div>
                    <div
                      className="rt-bar-track"
                      role="progressbar"
                      aria-label={`${bt.label}: ${bt.correct} trên ${bt.total} câu đúng`}
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <i
                        style={{
                          width: `${pct}%`,
                          background: pct >= 75 ? "#137343" : pct >= 50 ? "#004b9b" : "#c2410c",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {report.topTraps.length > 0 && (
          <section className="rt-trap-section">
            <h2>Các bẫy nghe bạn hay dính nhất</h2>
            <div className="rt-trap-grid">
              {report.topTraps.map((t) => (
                <div key={t.code} className="rt-trap-card">
                  <div className="rt-trap-card-top">
                    <span className="rt-trap-icon" aria-hidden="true">
                      <AlertTriangleIcon size={15} />
                    </span>
                    <b>{t.name}</b>
                    <span className="rt-trap-count">{t.count} câu</span>
                  </div>
                  <p className="rt-trap-fix">
                    <b>Cách sửa:</b> {t.fix}
                  </p>
                  <div className="rt-trap-qs">
                    {t.questionNumbers.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className="rt-trap-qbtn"
                        onClick={() => onStartReview("wrong", n)}
                        aria-label={`Chữa câu ${n}`}
                      >
                        Q{n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="rt-summary-footer">
          <button type="button" className="rt-link-btn" onClick={onBackToTest}>
            <ArrowLeftIcon size={13} /> Quay lại xem đề
          </button>
          <a href="/ielts-test/" className="rt-link-btn">
            Về danh sách đề
          </a>

          {!confirmReset ? (
            <button type="button" className="rt-link-btn" onClick={() => setConfirmReset(true)}>
              Làm lại từ đầu (xóa bài cũ)
            </button>
          ) : (
            <div className="rt-inline-confirm" role="alertdialog" aria-label="Xác nhận xóa bài cũ">
              <span>Xóa toàn bộ đáp án đã lưu?</span>
              <button
                type="button"
                className="rt-mini-btn danger"
                onClick={() => {
                  setConfirmReset(false);
                  onRestartAll();
                }}
              >
                Xóa &amp; làm lại
              </button>
              <button type="button" className="rt-mini-btn" onClick={() => setConfirmReset(false)}>
                Hủy
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
