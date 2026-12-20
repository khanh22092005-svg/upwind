// Simplified bespoke hero visual showcasing human-like IELTS feedback
// on a multi-layered Listening Part 3 trap (distractor -> pivot -> paraphrase).
// Uses static visual styling (no fake clickable chrome or raw screenshot clutter).

import { AnimatedAvatar } from "../reading-test/components/AnimatedAvatar";
import { CheckIcon, Volume2Icon, XIcon } from "./shared/Icons";

export function HeroReviewExample() {
  return (
    <aside
      className="hub-hero-demo"
      aria-label="Ví dụ Cô Anh Thư chữa câu bẫy Listening Part 3"
    >
      <div className="hub-demo-teacher">
        <div className="hub-demo-avatar">
          <AnimatedAvatar
            who="teacher"
            mood="smile"
            variant="standing"
            size={70}
            animate={false}
          />
          <span className="hub-demo-name">Cô Anh Thư</span>
        </div>

        <div className="hub-demo-bubble">
          <div className="hub-demo-pills">
            <span className="hub-demo-pill">Câu 22 · Listening Part 3</span>
            <span className="hub-demo-pill warn">Bẫy đổi ý giữa chừng</span>
          </div>
          <p className="hub-demo-speech">
            “Nghe <b>“dig deep pits”</b> dễ khoanh A lắm, nhưng đó chỉ là ý ban
            đầu của Maya thôi! Nghe kỹ chỗ <b>“but Oliver convinced me to…”</b>{" "}
            — cách chốt cuối cùng là <b>B</b> nha.”
          </p>
          <div className="hub-demo-voice-note">
            <Volume2Icon size={13} />
            <span>Giọng Cô Anh Thư · Kèm phát lại 0:08 dẫn chứng</span>
          </div>
        </div>
      </div>

      <div className="hub-demo-stage">
        <div className="hub-demo-card hub-demo-transcript">
          <div className="hub-demo-card-head">
            <span className="hub-demo-card-title">Transcript · Part 3</span>
            <span className="hub-demo-speaker">Maya</span>
          </div>
          <p className="hub-demo-quote">
            “I{" "}
            <span className="hub-demo-trap">
              originally wanted to dig deep pits
            </span>
            , but Oliver convinced me to…”
          </p>
          <div className="hub-demo-evidence-box">
            <span className="hub-demo-evidence-tag">Dẫn chứng</span>
            <p className="hub-demo-evidence-text">
              “…skim only the top five centimetres of sand along a straight line.”
            </p>
          </div>
        </div>

        <div className="hub-demo-card hub-demo-question">
          <p className="hub-demo-q-prompt">
            <b>22.</b> Which sampling method did the students finally use?
          </p>
          <div className="hub-demo-opts">
            <div className="hub-demo-opt wrong">
              <span className="hub-demo-opt-text">
                <b>A.</b> Digging deep pits across the beach
              </span>
              <span className="hub-demo-opt-tag wrong">
                Bạn chọn <XIcon size={11} />
              </span>
            </div>
            <div className="hub-demo-opt right">
              <span className="hub-demo-opt-text">
                <b>B.</b> Collecting only the top layer of sand
              </span>
              <span className="hub-demo-opt-tag right">
                Đáp án <CheckIcon size={11} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
