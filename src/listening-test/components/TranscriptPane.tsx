// Interactive Transcript pane shown during Review Mode:
//   - Color-coded AA speakers + timestamps for every turn
//   - Tracks exact { key, rate } so clicking 0.85× lights up 0.85× (not 1×!)
//   - Active evidence span glows amber with a Target icon Q# pill

import type { RefObject } from "react";
import { PlayIcon, TargetIcon, Volume2Icon } from "../../ielts-test/shared/Icons";
import type { ListeningPart, TimestampsMap } from "../types";
import { formatTimeMMSS } from "../utils/audioPlayer";

export function TranscriptPane({
  part,
  timestamps,
  fontScale,
  activeEvId,
  activeTurnId,
  activeQuestionNum,
  zoomActive,
  clipPlaying,
  onReplayWindow,
  scrollRef,
}: {
  part: ListeningPart;
  timestamps: TimestampsMap;
  fontScale: number;
  activeEvId?: string;
  activeTurnId?: string;
  activeQuestionNum?: number;
  zoomActive?: boolean;
  clipPlaying: { key: string; rate: number } | null;
  onReplayWindow: (key: string, audioUrl: string, start: number, end: number, rate: number) => void;
  scrollRef: RefObject<HTMLDivElement | null>;
}) {
  const spMap = Object.fromEntries(part.speakers.map((s) => [s.id, s]));

  return (
    <section
      className="lt-pane lt-transcript-pane"
      ref={scrollRef}
      aria-label={`Transcript Part ${part.number}`}
    >
      <div className="lt-transcript-inner" style={{ fontSize: `${fontScale}rem` }}>
        <div className="lt-transcript-head">
          <h2>{part.title}</h2>
          <p className="rt-passage-meta-line">
            Transcript · Part {part.number} · {part.accentLabel}
          </p>
          <p className="lt-transcript-sub">{part.context}</p>
          <p className="lt-tip-line">
            Bấm <b>Nghe</b> trên bất kỳ câu nào để phát lại đúng đoạn đó (hoặc <b>0.85×</b> để soi nối âm).
          </p>
        </div>

        <div className="lt-turns">
          {part.turns.map((turn) => {
            const sp = spMap[turn.speakerId] ?? part.speakers[0];
            const ts = timestamps[turn.id];
            const isActiveTurn = activeTurnId === turn.id;
            const isZoomed = isActiveTurn && Boolean(zoomActive);
            const isPlaying1x = clipPlaying?.key === turn.id && clipPlaying.rate === 1;
            const isPlayingSlow = clipPlaying?.key === turn.id && clipPlaying.rate !== 1;

            return (
              <div
                key={turn.id}
                data-turn-id={turn.id}
                className={
                  "lt-turn" +
                  (isActiveTurn ? " is-active-turn" : "") +
                  (isZoomed ? " is-zoomed" : "")
                }
              >
                <div className="lt-turn-head">
                  <span className="lt-sp-dot" style={{ background: sp.color }} />
                  <b className="lt-sp-name" style={{ color: sp.color }}>
                    {sp.name}
                  </b>
                  {ts && (
                    <span className="lt-turn-time">{formatTimeMMSS(ts.start)}</span>
                  )}
                  {ts && (
                    <div className="lt-turn-btns">
                      <button
                        type="button"
                        className={"lt-mini-play" + (isPlaying1x ? " playing" : "")}
                        onClick={() => onReplayWindow(turn.id, part.audioUrl, ts.start, ts.end + 0.15, 1)}
                        aria-label={`Nghe lại câu của ${sp.name} ở tốc độ 1x`}
                        title="Nghe lại dòng này (1×)"
                      >
                        {isPlaying1x ? (
                          <>
                            <Volume2Icon size={12} /> Đang phát
                          </>
                        ) : (
                          <>
                            <PlayIcon size={11} /> Nghe
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        className={"lt-mini-play slow" + (isPlayingSlow ? " playing" : "")}
                        onClick={() => onReplayWindow(turn.id, part.audioUrl, ts.start, ts.end + 0.15, 0.85)}
                        aria-label={`Nghe chậm câu của ${sp.name} ở tốc độ 0.85x`}
                        title="Nghe chậm 0.85×"
                      >
                        {isPlayingSlow ? (
                          <>
                            <Volume2Icon size={12} /> 0.85×
                          </>
                        ) : (
                          "0.85×"
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <p className="lt-turn-text">
                  {turn.segments.map((seg, i) => {
                    if (typeof seg === "string") return <span key={i}>{seg}</span>;
                    const isEv = seg.evId === activeEvId;
                    return (
                      <span
                        key={i}
                        data-ev={seg.evId}
                        className={"lt-ev" + (isEv ? " is-ev-active" : "")}
                      >
                        {isEv && activeQuestionNum && (
                          <span className="lt-ev-pill">
                            <TargetIcon size={11} /> Q{activeQuestionNum}
                          </span>
                        )}
                        {seg.text}
                      </span>
                    );
                  })}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
