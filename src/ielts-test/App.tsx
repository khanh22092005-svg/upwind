// Unified UpWind IELTS Mock Test Hub (/ielts-test/).
// Lets students pick a skill, inspect live saved progress/band from localStorage, and jump into tests.

import { useCallback, useEffect, useState } from "react";
import { HeroReviewExample } from "./HeroReviewExample";
import { trackEvent, trackPageView } from "./shared/analytics";
import {
  ArrowRightIcon,
  BookOpenIcon,
  CheckIcon,
  HeadphonesIcon,
  LogOutIcon,
  MicIcon,
  PenLineIcon,
  UserIcon,
} from "./shared/Icons";
import { StudentLoginModal } from "./shared/StudentLoginModal";
import {
  loadStudent,
  logoutStudent,
  type MockStudent,
} from "./shared/studentAuth";

type SkillTab = "all" | "listening" | "reading" | "writing" | "speaking";

interface SavedSummary {
  answered: number;
  lastBand?: number;
  lastScore?: number;
}

function readSaved(key: string): SavedSummary {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { answered: 0 };
    const p = JSON.parse(raw) as {
      answers?: Record<string, unknown>;
      lastBand?: number;
      lastScore?: number;
    };
    const answered = Object.values(p.answers ?? {}).filter((v) =>
      typeof v === "string" ? v.trim().length > 0 : Array.isArray(v) && v.length > 0,
    ).length;
    return { answered, lastBand: p.lastBand, lastScore: p.lastScore };
  } catch {
    return { answered: 0 };
  }
}

function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="UpWind">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#004b9b" strokeWidth="3.5" />
      <path d="M50 24 L50 60 L24 60 Z" fill="#004b9b" />
      <line x1="50" y1="20" x2="50" y2="70" stroke="#004b9b" strokeWidth="4" strokeLinecap="round" />
      <path d="M28 70 Q50 78 72 70" fill="none" stroke="#004b9b" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 78 Q50 86 76 78" fill="none" stroke="#6ac5e8" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function SkillIcon({ skill }: { skill: Exclude<SkillTab, "all"> }) {
  if (skill === "listening") return <HeadphonesIcon size={14} />;
  if (skill === "reading") return <BookOpenIcon size={14} />;
  if (skill === "writing") return <PenLineIcon size={14} />;
  return <MicIcon size={14} />;
}

interface TestCard {
  id: string;
  skill: Exclude<SkillTab, "all">;
  skillLabel: string;
  title: string;
  meta: string;
  desc: string;
  tags: string[];
  href?: string;
  status: "live" | "soon";
  storageKey?: string;
  highlights: string[];
}

const CATALOG: TestCard[] = [
  {
    id: "lt-1",
    skill: "listening",
    skillLabel: "Listening",
    title: "IELTS Listening · Full Mock Test #1",
    meta: "4 Parts · 40 câu · 30 phút · Đa giọng Anh–Úc–Mỹ",
    desc: "Harbourview Club · Botanical Gardens · Marine Microplastics · Underground Farming. Có kiểm tra tai nghe, ẩn transcript khi thi, nộp xong phát lại đúng 5–10s dẫn chứng và chỉ thẳng câu trong Transcript!",
    tags: ["Sẵn sàng", "Audio thật", "So Transcript"],
    href: "/listening-test/",
    status: "live",
    storageKey: "upwind-listening-test-v1",
    highlights: ["Nghe lại dẫn chứng 0.85× / 1×", "Chỉ rõ bẫy đổi ý, nhầm số, thiếu -s", "Cô Anh Thư + Minh + Lan"],
  },
  {
    id: "rt-1",
    skill: "reading",
    skillLabel: "Reading",
    title: "IELTS Academic Reading · Full Mock Test #1",
    meta: "3 Passages · 40 câu · 60 phút · 8 dạng bài",
    desc: "Bioluminescence · Urban Trees · How Children Learn Language. Giao diện thi máy chia đôi màn hình, bôi đen highlight vàng và cô chỉ laser thẳng vào câu dẫn chứng!",
    tags: ["Sẵn sàng", "Highlight vàng", "40 câu"],
    href: "/reading-test/",
    status: "live",
    storageKey: "upwind-reading-test-v1",
    highlights: ["Báo cáo lỗi theo từng bẫy dễ hiểu", "Chỉ thẳng câu dẫn chứng trên đề", "Hỏi thêm hiện thẳng sân khấu"],
  },
  {
    id: "wt-1",
    skill: "writing",
    skillLabel: "Writing",
    title: "IELTS Writing · Task 1 & Task 2 Lab",
    meta: "Task 1 (20p) · Task 2 (40p) · Chấm theo chuẩn TR/CC/LR/GRA",
    desc: "So sánh bài của bạn với mẫu Band 5.5 vs Band 7.0 ngay trên đề — bản tĩnh chạy miễn phí và sẵn cổng kết nối AI để sửa từng câu.",
    tags: ["Sắp mở", "Chữa chi tiết"],
    status: "soon",
    highlights: ["Đếm từ & soát từ nối lặp tự động", "So sánh lỗi lập luận & nâng câu", "Luyện phân tích đề & lập dàn ý bài viết"],
  },
  {
    id: "sp-1",
    skill: "speaking",
    skillLabel: "Speaking",
    title: "IELTS Speaking · Phòng thi giả lập Part 1–3",
    meta: "11–14 phút · Thu âm trình duyệt · Đối chiếu Band 7.5+",
    desc: "Giám khảo hoạt hình đọc câu hỏi, thu âm trực tiếp không cần cài app, nghe lại giọng mình song song bài mẫu Band 7.5+ và luyện nói nhại (shadowing).",
    tags: ["Sắp mở", "Thu âm trực tiếp"],
    status: "soon",
    highlights: ["Cue card Part 2 đếm giờ 1p + 2p", "Transcript Band 6 vs Band 7.5", "Shadowing từng cụm ăn điểm"],
  },
];

function loadSavedMap(): Record<string, SavedSummary> {
  const out: Record<string, SavedSummary> = {};
  for (const c of CATALOG) {
    if (c.storageKey) out[c.id] = readSaved(c.storageKey);
  }
  return out;
}

export default function App() {
  const [tab, setTab] = useState<SkillTab>("all");
  const [savedMap, setSavedMap] = useState<Record<string, SavedSummary>>(() => loadSavedMap());
  const [student, setStudent] = useState<MockStudent | null>(() => loadStudent());
  const [loginOpen, setLoginOpen] = useState(false);

  const refreshSaved = useCallback(() => {
    setSavedMap(loadSavedMap());
    setStudent(loadStudent());
  }, []);

  useEffect(() => {
    trackPageView();
    const onVis = () => {
      if (document.visibilityState === "visible") refreshSaved();
    };
    window.addEventListener("pageshow", refreshSaved);
    window.addEventListener("focus", refreshSaved);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pageshow", refreshSaved);
      window.removeEventListener("focus", refreshSaved);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refreshSaved]);

  const visible = tab === "all" ? CATALOG : CATALOG.filter((c) => c.skill === tab);

  return (
    <div className="hub-shell">
      <a href="#hub-main" className="uw-skip-link">
        Chuyển tới nội dung chính
      </a>

      <header className="hub-header">
        <a href="/ielts-test/" className="hub-brand">
          <Logo size={30} />
          <span>UpWind <b>IELTS Test Hub</b></span>
        </a>
        <nav className="hub-header-links" aria-label="Liên kết phụ">
          <a
            href="/ielts-self-study/"
            onClick={() => trackEvent("click_nav", "ielts_self_study")}
          >
            Học IELTS với giảng viên
          </a>
          {student ? (
            <button
              type="button"
              className="uw-hub-auth-btn"
              onClick={() => {
                void logoutStudent();
                setStudent(null);
              }}
              title={`${student.name} (${student.email}) — bấm để đăng xuất`}
            >
              <UserIcon size={13} />
              <span>{student.name.split(" ").slice(-1)[0]}</span>
              <LogOutIcon size={13} />
            </button>
          ) : (
            <button
              type="button"
              className="uw-hub-auth-btn"
              onClick={() => {
                trackEvent("login_open", "hub_header");
                setLoginOpen(true);
              }}
            >
              <UserIcon size={13} />
              <span>Đăng nhập</span>
            </button>
          )}
        </nav>
      </header>

      <main id="hub-main" className="hub-main">
        <section className="hub-hero">
          <div className="hub-hero-text">
            <h1>Làm bài thi và được chữa như giáo viên thật!</h1>
            <p>
              Được chữa bài tức thì bởi <b>Cô Anh Thư</b> — chi tiết và sống động từng câu một ngay trên đề thi và Transcript, không cần đọc key khô khan.
            </p>
            <div className="hub-hero-ctas">
              <a
                href="/listening-test/"
                className="hub-btn primary"
                onClick={() => trackEvent("click_cta", "hero_listening")}
              >
                <HeadphonesIcon size={17} /> Vào đề Listening #1
              </a>
              <a
                href="/reading-test/"
                className="hub-btn ghost"
                onClick={() => trackEvent("click_cta", "hero_reading")}
              >
                <BookOpenIcon size={17} /> Vào đề Reading #1
              </a>
            </div>
          </div>

          <HeroReviewExample />
        </section>

        <section className="hub-catalog" aria-label="Danh sách đề thi">
          <div className="hub-tabs" role="tablist" aria-label="Lọc theo kỹ năng">
            {(
              [
                ["all", "Tất cả (4)", null],
                ["listening", "Listening", "listening"],
                ["reading", "Reading", "reading"],
                ["writing", "Writing", "writing"],
                ["speaking", "Speaking", "speaking"],
              ] as [SkillTab, string, Exclude<SkillTab, "all"> | null][]
            ).map(([id, label, iconSkill]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                aria-controls="hub-catalog-grid"
                className={"hub-tab" + (tab === id ? " active" : "")}
                onClick={() => {
                  setTab(id);
                  trackEvent("click_filter", id);
                }}
              >
                {iconSkill && <SkillIcon skill={iconSkill} />}
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div id="hub-catalog-grid" className="hub-grid" role="tabpanel">
            {visible.map((card) => {
              const saved = savedMap[card.id];
              const isLive = card.status === "live";
              return (
                <article key={card.id} className={"hub-card" + (isLive ? "" : " is-soon")}>
                  <div className="hub-card-top">
                    <span className={"hub-skill-pill " + card.skill}>
                      <SkillIcon skill={card.skill} /> {card.skillLabel}
                    </span>
                    <div className="hub-tags">
                      {card.tags.map((tag) => (
                        <span key={tag} className={"hub-tag" + (isLive ? "" : " muted")}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  <h2>{card.title}</h2>
                  <p className="hub-card-meta">{card.meta}</p>
                  <p className="hub-card-desc">{card.desc}</p>

                  <ul className="hub-card-points">
                    {card.highlights.map((h) => (
                      <li key={h}>
                        <CheckIcon size={14} className="hub-check-ico" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="hub-card-foot">
                    {isLive && saved && (saved.answered > 0 || saved.lastBand !== undefined) ? (
                      <span className="hub-progress-badge">
                        {saved.lastBand !== undefined
                          ? `Lần gần nhất: Band ${saved.lastBand.toFixed(1)} (${saved.lastScore ?? 0}/40)`
                          : `Đang làm dở: ${saved.answered}/40 câu`}
                      </span>
                    ) : (
                      <span className="hub-progress-badge muted">
                        {isLive ? "Đầy đủ audio 40 câu" : "Đang hoàn thiện"}
                      </span>
                    )}

                    {isLive && card.href ? (
                      <a
                        href={card.href}
                        className="hub-btn primary sm"
                        onClick={() => trackEvent("click_test_card", card.id)}
                      >
                        {saved && saved.answered > 0 && saved.lastBand === undefined
                          ? "Tiếp tục làm"
                          : "Mở đề thi"}
                        <ArrowRightIcon size={15} />
                      </a>
                    ) : (
                      <span className="hub-soon-btn">Sắp ra mắt</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </main>

      <StudentLoginModal
        open={loginOpen}
        title="Đăng nhập học viên"
        subtitle="Lưu thông tin một lần để vào làm tất cả đề Listening & Reading."
        submitLabel="Lưu thông tin"
        initialStudent={student}
        onClose={() => setLoginOpen(false)}
        onSuccess={(s) => {
          setStudent(s);
          setLoginOpen(false);
          trackEvent("login_success", "hub");
        }}
      />
    </div>
  );
}
