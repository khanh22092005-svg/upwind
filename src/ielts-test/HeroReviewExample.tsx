// Simplified mini application window mirroring the real UpWind Review Stage:
// mini top bar + Comic Teacher Dock + dimmed split-pane exam canvas with bright
// white spotlight cutouts and a pulsing top-right orange laser pointer.
// Uses the multi-layered Listening Part 3 Q22 trap (distractor -> pivot -> paraphrase).

import { AnimatedAvatar } from "../reading-test/components/AnimatedAvatar";
import {
  CheckIcon,
  HelpCircleIcon,
  PlayIcon,
  RotateCcwIcon,
  Volume2Icon,
  XIcon,
} from "./shared/Icons";

function MiniSailLogo() {
  return (
    <svg width={18} height={18} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#004b9b" strokeWidth="5" />
      <path d="M50 24 L50 60 L24 60 Z" fill="#004b9b" />
      <line x1="50" y1="20" x2="50" y2="70" stroke="#004b9b" strokeWidth="5" strokeLinecap="round" />
      <path d="M28 70 Q50 78 72 70" fill="none" stroke="#004b9b" strokeWidth="5" strokeLinecap="round" />
      <path d="M24 78 Q50 86 76 78" fill="none" stroke="#6ac5e8" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

export function HeroReviewExample() {
  return (
    <aside
      className="hub-stage-mockup"
      aria-label="Mô phỏng giao diện Cô Anh Thư chữa câu bẫy Listening Part 3"
    >
      {/* 1. Simplified Mini Exam Top Bar */}
      <div className="hub-mock-topbar">
        <span className="hub-mock-brand">
          <MiniSailLogo />
          <span>Listening · Test #1</span>
        </span>
        <span className="hub-mock-part-pill">Part 3</span>
        <span className="hub-mock-band-pill">Band 6.5 · 28/40</span>
      </div>

      {/* 2. Top Comic Teacher Dock */}
      <div className="hub-mock-dock">
        <div className="hub-mock-avatar">
          <AnimatedAvatar
            who="teacher"
            mood="smile"
            variant="standing"
            size={60}
            animate={false}
          />
          <span className="hub-mock-name">Cô Anh Thư</span>
        </div>

        <div className="hub-mock-bubble">
          <div className="hub-mock-pills">
            <span className="hub-mock-pill is-navy">Câu 22</span>
            <span className="hub-mock-pill is-wrong">Bạn chọn: A</span>
            <span className="hub-mock-pill is-warn">Bẫy đổi ý giữa chừng</span>
          </div>
          <p className="hub-mock-speech">
            “Nghe cụm <b>“dig deep pits”</b> dễ khoanh A lắm, nhưng đó chỉ là ý
            ban đầu của Maya thôi! Chú ý chỗ <b>“but Oliver convinced me to…”</b>{" "}
            — cách chốt cuối cùng phải là <b>B</b> nha.”
          </p>
          <div className="hub-mock-cues" aria-hidden="true">
            <span className="hub-mock-cue is-play">
              <PlayIcon size={10} />
              <span>Đang giảng</span>
            </span>
            <span className="hub-mock-cue is-replay">
              <RotateCcwIcon size={11} />
              <span>Nghe lại 0:08</span>
            </span>
            <span className="hub-mock-cue is-ask">
              <HelpCircleIcon size={11} />
              <span>Hỏi cô (2)</span>
            </span>
            <span className="hub-mock-cue is-audio">
              <Volume2Icon size={11} />
            </span>
          </div>
        </div>
      </div>

      {/* 3. Dimmed Split-Pane Exam Canvas with Bright Spotlight Cutouts */}
      <div className="hub-mock-canvas">
        {/* Left Pane: Transcript */}
        <div className="hub-mock-col">
          <div className="hub-mock-dim-item" aria-hidden="true">
            <span className="hub-mock-dim-label">Oliver</span>
            <p>“So which method did we end up putting in the report?”</p>
          </div>

          <div className="hub-mock-spotlight is-evidence">
            <div className="hub-mock-laser" aria-hidden="true">
              <span className="hub-mock-laser-ring" />
              <span className="hub-mock-laser-dot" />
              <span className="hub-mock-laser-tag">Dẫn chứng</span>
            </div>

            <div className="hub-mock-ev-head">
              <span className="hub-mock-speaker">Maya</span>
              <span className="hub-mock-ev-meta">Transcript · Part 3</span>
            </div>
            <p className="hub-mock-quote">
              “I{" "}
              <span className="hub-mock-trap">
                originally wanted to dig deep pits
              </span>
              , but Oliver convinced me to{" "}
              <mark className="hub-mock-hl">
                skim only the top five centimetres of sand along a straight line.
              </mark>
              ”
            </p>
          </div>
        </div>

        {/* Right Pane: Question Card */}
        <div className="hub-mock-col">
          <div className="hub-mock-dim-item is-q-dim" aria-hidden="true">
            <div className="hub-mock-dim-qrow">
              <span className="hub-mock-dim-num">21</span>
              <span className="hub-mock-dim-ok">✓ Đúng</span>
            </div>
            <p>What caused the biggest difficulty during fieldwork?</p>
          </div>

          <div className="hub-mock-spotlight is-question">
            <div className="hub-mock-q-head">
              <span className="hub-mock-q-num">22</span>
              <span className="hub-mock-q-prompt">
                Which sampling method did the students finally use?
              </span>
              <span className="hub-mock-q-status">
                <XIcon size={11} /> Sai
              </span>
            </div>

            <div className="hub-mock-opts">
              <div className="hub-mock-opt wrong">
                <span className="hub-mock-opt-text">
                  <b>A.</b> Digging deep pits across the beach
                </span>
                <span className="hub-mock-opt-badge wrong">
                  Bạn chọn <XIcon size={10} />
                </span>
              </div>
              <div className="hub-mock-opt right">
                <span className="hub-mock-opt-text">
                  <b>B.</b> Collecting only the top layer of sand
                </span>
                <span className="hub-mock-opt-badge right">
                  Đáp án <CheckIcon size={10} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
