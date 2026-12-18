import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { SlideCanvas } from "@openmaic/renderer";
import { BAD_IDEAS, CRITERIA, CRITERIA_VI, LESSON, PEOPLE, PROMPT, REFLECT, SCENES, TF, type Scene, type Step, type Who } from "./lesson";
import audioMap from "./audio.json";

const ZALO_URL = "https://zalo.me/84375810412";
const AUDIO = audioMap as Record<string, string>;
const stepKey = (scene: Scene, i: number) => `${scene.id}-${i + 1}`;

/** Reading time for a line when it has no recorded audio (about 15 characters a second). */
const readMs = (s: string) => Math.max(2200, s.length * 68);

/** Visual state of a slide at step i: what is spotlit, pointed at and visible. */
function visualAt(steps: Step[], i: number) {
  let spot: string | undefined;
  const shown = new Set<string>();
  for (let k = 0; k <= i && k < steps.length; k++) {
    const s = steps[k];
    if (s.spot !== undefined) spot = s.spot ?? undefined;
    s.reveal?.forEach((id) => shown.add(id));
  }
  const hidden = steps.flatMap((s) => s.reveal ?? []).filter((id) => !shown.has(id));
  return { spot, laser: steps[i]?.laser, hidden };
}

/* Captions: English in “quotes” shows in bold blue. */
function Caption({ text }: { text: string }) {
  const parts = text.split(/(“[^”]+”)/g);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("“") ? (
          <b key={i} className="wd-en">
            {p}
          </b>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

function Avatar({ who, size = 40 }: { who: Who; size?: number }) {
  const p = PEOPLE[who];
  return (
    <span className="wd-avatar" style={{ background: p.color, width: size, height: size, fontSize: size * 0.45 }} aria-hidden="true">
      {who === "teacher" ? <Logo size={size * 0.72} white /> : p.initial}
    </span>
  );
}

function Logo({ size = 34, white }: { size?: number; white?: boolean }) {
  const c = white ? "#fff" : "var(--color-upwind-primary)";
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="UpWind">
      <circle cx="50" cy="50" r="46" fill="none" stroke={c} strokeWidth="3"></circle>
      <path d="M50 24 L50 60 L24 60 Z" fill={c}></path>
      <line x1="50" y1="20" x2="50" y2="70" stroke={c} strokeWidth="4" strokeLinecap="round"></line>
      <path d="M28 70 Q50 78 72 70" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round"></path>
      <path d="M24 78 Q50 86 76 78" fill="none" stroke={white ? "#cfeaf7" : "oklch(0.78 0.10 225)"} strokeWidth="4" strokeLinecap="round"></path>
    </svg>
  );
}

const I = {
  play: <path d="M7 4v16l13-8z" fill="currentColor" stroke="none" />,
  pause: (
    <>
      <rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
      <rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" />
    </>
  ),
  prev: <path d="M15 6l-6 6 6 6" />,
  next: <path d="M9 6l6 6-6 6" />,
  check: <path d="M5 12l5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  replay: <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />,
};
function Ico({ d, size = 22 }: { d: ReactNode; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d}
    </svg>
  );
}

/* ---------------- Start screen ---------------- */
function Start({ onStart }: { onStart: () => void }) {
  return (
    <main className="wd-start">
      <div className="wd-start-card">
        <span className="wd-eyebrow">UpWind Demo Class · IELTS Writing Task 2</span>
        <h1>{LESSON.title}</h1>
        <p className="wd-en-sub">
          <Caption text={LESSON.en} />
        </p>
        <p className="wd-meta">
          {LESSON.level} · khoảng {LESSON.minutes} phút · miễn phí
        </p>
        <ul className="wd-goals">
          {LESSON.goals.map((g) => (
            <li key={g}>
              <Ico d={I.check} size={20} />
              <span>
                <Caption text={g} />
              </span>
            </li>
          ))}
        </ul>
        <div className="wd-class">
          {(["teacher", "minh", "lan"] as Who[]).map((w) => (
            <div key={w} className="wd-person">
              <Avatar who={w} size={48} />
              <b>{PEOPLE[w].name}</b>
              <small>{PEOPLE[w].role}</small>
            </div>
          ))}
        </div>
        <button className="wd-btn primary big" onClick={onStart}>
          <Ico d={I.play} /> Vào lớp
        </button>
        <p className="wd-hint">Bật âm thanh để nghe giảng. Bấm vào slide hoặc phím cách để tạm dừng.</p>
      </div>
    </main>
  );
}

/* ---------------- Brainstorm (solo, 5 minutes) ---------------- */
export type Outline = { side: "import" | "own" | "both" | null; ideas: [string, string] };

function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft(left - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
}

const SIDES: { id: NonNullable<Outline["side"]>; label: string }[] = [
  { id: "import", label: "🎬 Ủng hộ phim nhập khẩu" },
  { id: "own", label: "🇻🇳 Ủng hộ tự sản xuất" },
  { id: "both", label: "⚖️ Cân bằng cả hai" },
];

function Brainstorm({ outline, setOutline, onDone }: { outline: Outline; setOutline: (o: Outline) => void; onDone: () => void }) {
  const clock = useCountdown(300);
  const ready = outline.side && outline.ideas[0].trim().length > 10;
  return (
    <div className="wd-panel">
      <div className="wd-game-top">
        <span>
          <b>Phòng thi giả lập</b> · viết dàn ý: ý chính + vì sao
        </span>
        <span className="wd-streak">⏱ {clock}</span>
      </div>
      <p className="wd-prompt big">{PROMPT}</p>
      <p className="wd-label">Bạn đứng ở đâu?</p>
      <div className="wd-choices three">
        {SIDES.map((s) => (
          <button key={s.id} className={"wd-choice" + (outline.side === s.id ? " correct" : "")} onClick={() => setOutline({ ...outline, side: s.id })}>
            {s.label}
          </button>
        ))}
      </div>
      {[0, 1].map((k) => (
        <div key={k} className="wd-field">
          <label className="wd-label" htmlFor={`wd-idea-${k}`}>
            Ý {k + 1} {k === 1 && <small className="wd-small">(không bắt buộc)</small>}
          </label>
          <textarea
            id={`wd-idea-${k}`}
            className="wd-textarea"
            rows={2}
            placeholder={k === 0 ? "Ví dụ: Phim nội địa giữ lại lịch sử… vì…" : "Ý thứ hai của bạn…"}
            value={outline.ideas[k]}
            onChange={(e) => {
              const ideas = [...outline.ideas] as [string, string];
              ideas[k] = e.target.value;
              setOutline({ ...outline, ideas });
            }}
          />
        </div>
      ))}
      <p className="wd-small">Viết tiếng Việt hay tiếng Anh đều được. Dàn ý của bạn chỉ lưu trên máy này, cuối buổi mình sẽ quay lại.</p>
      <button className="wd-btn primary" onClick={onDone} disabled={!ready}>
        {ready ? "Nộp dàn ý" : "Chọn phe và viết ít nhất 1 ý"} {ready && <Ico d={I.next} />}
      </button>
    </div>
  );
}

/* ---------------- 8 true/false statements ---------------- */
function TrueFalse({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  if (i >= TF.length)
    return (
      <div className="wd-panel center">
        <span className="wd-eyebrow">Bất ngờ chưa?</span>
        <div className="wd-big-score">
          {score}/{TF.length}
        </div>
        <p>
          <b>Cả 8 câu đều sai.</b> {score === TF.length ? "Bạn đọc đề rất kỹ!" : "Câu nào bạn chọn Đúng chính là cái bẫy bạn dễ mắc khi đọc đề."}
        </p>
        <button className="wd-btn primary" onClick={onDone}>
          Xem 2 bẫy lớn <Ico d={I.next} />
        </button>
      </div>
    );
  const item = TF[i];
  const pick = (v: boolean) => {
    if (picked !== null) return;
    setPicked(v);
    if (!v) setScore((s) => s + 1);
  };
  const right = picked === false;
  return (
    <div className="wd-panel">
      <div className="wd-game-top">
        <span>
          Câu {i + 1}/{TF.length} · Đúng hay sai?
        </span>
        <span className="wd-streak">Điểm: {score}</span>
      </div>
      <details className="wd-mini-prompt">
        <summary>Xem lại đề</summary>
        {PROMPT}
      </details>
      <blockquote className={"wd-thesis" + (picked === null ? "" : right ? " ok" : " bad")}>{item.s}</blockquote>
      <div className="wd-choices two">
        <button className={"wd-choice" + (picked === true ? " wrong" : "")} onClick={() => pick(true)} disabled={picked !== null}>
          👍 Đúng
        </button>
        <button className={"wd-choice" + (picked !== null ? " correct" : "")} onClick={() => pick(false)} disabled={picked !== null}>
          👎 Sai
        </button>
      </div>
      {picked !== null && (
        <div className={"wd-feedback " + (right ? "ok" : "bad")}>
          <b>{right ? "Chính xác, câu này sai." : "Câu này sai."}</b> <Caption text={item.why} />
          <button className="wd-btn primary" onClick={() => (setI(i + 1), setPicked(null))}>
            {i + 1 < TF.length ? "Câu tiếp" : "Xem kết quả"} <Ico d={I.next} />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- What does this idea miss? ---------------- */
function Criteria({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  if (i >= BAD_IDEAS.length)
    return (
      <div className="wd-panel center">
        <div className="wd-big-score">
          {score}/{BAD_IDEAS.length}
        </div>
        <p>
          Một ý tốt: <b>Specific · Convincing · Relevant · Important · MECE</b>. Ý tốt hay dở còn tùy cách bạn lập luận để chứng minh nó.
        </p>
        <button className="wd-btn primary" onClick={onDone}>
          Tiếp tục <Ico d={I.next} />
        </button>
      </div>
    );
  const item = BAD_IDEAS[i];
  const right = picked === item.missing;
  return (
    <div className="wd-panel">
      <div className="wd-game-top">
        <span>
          Ví dụ {i + 1}/{BAD_IDEAS.length} · Ý này thiếu điều gì?
        </span>
        <span className="wd-streak">Điểm: {score}</span>
      </div>
      <blockquote className={"wd-thesis" + (picked === null ? "" : right ? " ok" : " bad")}>{item.idea}</blockquote>
      <div className="wd-choices crit">
        {CRITERIA.map((c) => (
          <button
            key={c}
            className={"wd-choice" + (picked !== null && c === item.missing ? " correct" : "") + (picked === c && !right ? " wrong" : "")}
            disabled={picked !== null}
            onClick={() => (setPicked(c), c === item.missing && setScore((s) => s + 1))}
          >
            <span>
              {c}
              <small className="wd-choice-vi">{CRITERIA_VI[c]}</small>
            </span>
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className={"wd-feedback " + (right ? "ok" : "bad")}>
          <b>{right ? "Chính xác!" : `Ý này thiếu: ${item.missing}.`}</b> <Caption text={item.why} />
          <button className="wd-btn primary" onClick={() => (setI(i + 1), setPicked(null))}>
            {i + 1 < BAD_IDEAS.length ? "Ví dụ tiếp" : "Xem kết quả"} <Ico d={I.next} />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- Reflection + call to action ---------------- */
function Reflect({ outline, onRestart }: { outline: Outline; onRestart: () => void }) {
  const [checks, setChecks] = useState(() => REFLECT.checks.map(() => false));
  const [show, setShow] = useState(false);
  const side = SIDES.find((s) => s.id === outline.side)?.label;
  return (
    <div className="wd-panel">
      <div className="wd-mine">
        <p className="wd-label">Dàn ý đầu tiên của bạn</p>
        {side ? (
          <>
            <p className="wd-side">{side}</p>
            {outline.ideas
              .filter((x) => x.trim())
              .map((x, k) => (
                <p key={k} className="wd-idea">
                  <b>Ý {k + 1}.</b> {x}
                </p>
              ))}
          </>
        ) : (
          <p className="wd-small">Bạn đã bỏ qua phần tự lên ý. Hãy thử nghĩ nhanh 2 ý cho đề trong đầu.</p>
        )}
      </div>
      <p className="wd-label">Soi lại bằng những gì vừa học</p>
      <div className="wd-checks">
        {REFLECT.checks.map((c, k) => (
          <label key={k} className={"wd-check" + (checks[k] ? " on" : "")}>
            <input type="checkbox" checked={checks[k]} onChange={() => setChecks((x) => x.map((v, n) => (n === k ? !v : v)))} />
            <span>
              <Caption text={c} />
            </span>
          </label>
        ))}
      </div>
      {!show ? (
        <button className="wd-btn ghost" onClick={() => setShow(true)}>
          Xem dàn ý mẫu của giáo viên
        </button>
      ) : (
        <div className="wd-samples">
          {REFLECT.sample.map((s) => (
            <div key={s.label} className="wd-sample">
              <span className="wd-tag">{s.label}</span>
              <p className="wd-sample-en">{s.text}</p>
            </div>
          ))}
          <p className="wd-small">Đây là một cách làm, không phải đáp án duy nhất. Quan trọng là ý đúng trọng tâm, có giải thích, và không trùng nhau.</p>
        </div>
      )}
      <div className="wd-cta">
        <h3>Muốn giáo viên góp ý dàn ý của bạn?</h3>
        <p>Gửi dàn ý cho UpWind qua Zalo. Trong khóa Writing 5.5 → 6.5, mình đi sâu từng framework, có bài tập và chấm bài theo TR, CC, LX, GR.</p>
        <div className="wd-cta-row">
          <a className="wd-btn primary" href={ZALO_URL} target="_blank" rel="noopener">
            Gửi qua Zalo
          </a>
          <button className="wd-btn ghost" onClick={onRestart}>
            <Ico d={I.replay} /> Học lại từ đầu
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Classroom player ---------------- */
const canFullscreen = typeof document !== "undefined" && !!document.documentElement.requestFullscreen;
async function toggleFullscreen() {
  if (document.fullscreenElement) return document.exitFullscreen();
  await document.documentElement.requestFullscreen().catch(() => {});
  // Phones: turn the slide sideways where the browser allows it.
  await (screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }).lock?.("landscape").catch(() => {});
}
function Classroom({ onRestart }: { onRestart: () => void }) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [interactiveOpen, setInteractiveOpen] = useState(false);
  const [outline, setOutline] = useState<Outline>({ side: null, ideas: ["", ""] });
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const scene = SCENES[sceneIdx];
  const step = scene.steps[stepIdx] as Step | undefined;
  const lastStep = stepIdx >= scene.steps.length - 1;
  const interactive = scene.kind !== "slide";

  const goScene = useCallback((n: number) => {
    if (n < 0 || n >= SCENES.length) return;
    setSceneIdx(n);
    setStepIdx(0);
    setInteractiveOpen(false);
    setPlaying(true);
  }, []);

  const advance = useCallback(() => {
    if (!lastStep) setStepIdx((i) => i + 1);
    else if (interactive) setInteractiveOpen(true);
    else if (sceneIdx < SCENES.length - 1) goScene(sceneIdx + 1);
  }, [lastStep, interactive, sceneIdx, goScene]);

  // Play the current line: recorded audio if there is one, else a reading-time timer.
  useEffect(() => {
    if (!playing || !step || (interactive && interactiveOpen)) return;
    const src = AUDIO[stepKey(scene, stepIdx)];
    let timer: number | undefined;
    let cancelled = false;
    const next = () => !cancelled && (timer = window.setTimeout(advance, 450 / speed));
    if (src) {
      const a = audioRef.current ?? new Audio();
      audioRef.current = a;
      a.src = src;
      a.playbackRate = speed;
      a.onended = next;
      a.play().catch(() => (timer = window.setTimeout(advance, readMs(step.say) / speed)));
    } else timer = window.setTimeout(advance, readMs(step.say) / speed);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.pause();
      }
    };
  }, [playing, sceneIdx, stepIdx, speed, interactive, interactiveOpen, advance, scene, step]);

  const back = () => {
    if (interactiveOpen) setInteractiveOpen(false);
    else if (stepIdx > 0) setStepIdx(stepIdx - 1);
    else if (sceneIdx > 0) {
      const p = SCENES[sceneIdx - 1];
      setSceneIdx(sceneIdx - 1);
      setStepIdx(p.steps.length - 1);
      setInteractiveOpen(p.kind !== "slide");
    }
  };
  const forward = () => {
    if (interactive && interactiveOpen) return;
    advance();
  };

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("textarea, input")) return;
      if (e.key === " ") (e.preventDefault(), setPlaying((p) => !p));
      if (e.key === "ArrowRight") forward();
      if (e.key === "ArrowLeft") back();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const vis = useMemo(() => (scene.kind === "slide" ? visualAt(scene.steps, stepIdx) : null), [scene, stepIdx]);
  const who = step?.who ?? "teacher";
  const progress = (sceneIdx + (interactiveOpen ? 1 : (stepIdx + 1) / (scene.steps.length + (interactive ? 1 : 0)))) / SCENES.length;

  return (
    <div className="wd-room">
      <header className="wd-bar">
        <a href="/ielts-self-study/" className="wd-brand" aria-label="UpWind">
          <Logo size={30} />
        </a>
        <div className="wd-bar-title">
          <b>{LESSON.short}</b>
          <small>
            Phần {sceneIdx + 1}/{SCENES.length} · {scene.title}
          </small>
        </div>
        {canFullscreen && (
          <button className="wd-speed" onClick={toggleFullscreen} aria-label="Toàn màn hình" title="Toàn màn hình (xoay ngang để slide to hơn)">
            ⛶
          </button>
        )}
        <button className="wd-speed" onClick={() => setSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))} aria-label="Tốc độ">
          {speed}×
        </button>
      </header>
      <div className="wd-progress">
        <i style={{ width: `${Math.min(100, progress * 100)}%` }} />
      </div>

      <main className="wd-main">
        {scene.kind === "slide" ? (
          <div className="wd-stage" onClick={() => setPlaying((p) => !p)}>
            <SlideCanvas
              slide={scene.slide}
              hiddenElementIds={vis!.hidden}
              effects={{
                spotlight: vis!.spot ? { elementId: vis!.spot, dimness: 0.55 } : undefined,
                laser: vis!.laser ? { elementId: vis!.laser, color: "#f2711c" } : undefined,
              }}
            />
            {!playing && (
              <div className="wd-paused">
                <Ico d={I.play} size={40} />
              </div>
            )}
          </div>
        ) : !interactiveOpen ? (
          <div className="wd-stage wd-intro-card" onClick={() => setInteractiveOpen(true)}>
            <span className="wd-eyebrow">{({ brainstorm: "Tự làm", truefalse: "Trò chơi", criteria: "Trò chơi", reflect: "Nhìn lại" } as Record<string, string>)[scene.kind]}</span>
            <h2>{scene.title}</h2>
            <button className="wd-btn primary">Bắt đầu</button>
          </div>
        ) : scene.kind === "brainstorm" ? (
          <Brainstorm outline={outline} setOutline={setOutline} onDone={() => goScene(sceneIdx + 1)} />
        ) : scene.kind === "truefalse" ? (
          <TrueFalse onDone={() => goScene(sceneIdx + 1)} />
        ) : scene.kind === "criteria" ? (
          <Criteria onDone={() => goScene(sceneIdx + 1)} />
        ) : (
          <Reflect outline={outline} onRestart={onRestart} />
        )}

        {step && !(interactive && interactiveOpen) && (
          <div className={"wd-caption" + (who !== "teacher" ? " peer" : "")} key={`${sceneIdx}-${stepIdx}`}>
            <Avatar who={who} />
            <div>
              <b className="wd-speaker" style={{ color: PEOPLE[who].color }}>
                {PEOPLE[who].name}
              </b>
              <p>
                <Caption text={step.say} />
              </p>
            </div>
          </div>
        )}
      </main>

      <nav className="wd-controls" aria-label="Điều khiển">
        <button className="wd-ctl" onClick={back} disabled={sceneIdx === 0 && stepIdx === 0 && !interactiveOpen} aria-label="Lùi lại">
          <Ico d={I.prev} />
        </button>
        <button className="wd-ctl main" onClick={() => setPlaying((p) => !p)} disabled={interactive && interactiveOpen} aria-label={playing ? "Tạm dừng" : "Phát"}>
          <Ico d={playing ? I.pause : I.play} size={26} />
        </button>
        <button className="wd-ctl" onClick={forward} disabled={interactive && interactiveOpen} aria-label="Tiếp">
          <Ico d={I.next} />
        </button>
        <div className="wd-dots">
          {SCENES.map((s, n) => (
            <button key={s.id} className={"wd-dot" + (n === sceneIdx ? " on" : n < sceneIdx ? " done" : "")} onClick={() => goScene(n)} aria-label={`Phần ${n + 1}: ${s.title}`} title={s.title} />
          ))}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  const [started, setStarted] = useState(false);
  const [run, setRun] = useState(0);
  if (!started) return <Start onStart={() => setStarted(true)} />;
  return <Classroom key={run} onRestart={() => (setRun((r) => r + 1), window.scrollTo({ top: 0 }))} />;
}
