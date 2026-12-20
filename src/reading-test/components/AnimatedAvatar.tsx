// Animated flat-vector characters ported from /Users/nk/animated-ytb/projects/us-vs-uk-vs-china/cast.py:
//   - variant="bust" (default): circular head-and-shoulders badge (used on Start / Summary / mini bar)
//   - variant="standing": borderless upper-body / 3/4 standing presenter with animated gesturing arms
//
// Mouth & gestures animate ONLY while talking={true} (never idle lip-flap); respects prefers-reduced-motion.

import { useEffect, useState } from "react";
import type { AvatarMood, AvatarWho } from "../types";

export const AVATAR_META: Record<
  AvatarWho,
  { name: string; role: string; ring: string; bg: string; badgeBg: string; badgeColor: string }
> = {
  teacher: {
    name: "Cô Anh Thư",
    role: "Giáo viên · IELTS 8.0",
    ring: "#004b9b",
    bg: "#eaf6fc",
    badgeBg: "#eaf6fc",
    badgeColor: "#004b9b",
  },
  minh: {
    name: "Minh",
    role: "Bạn cùng lớp",
    ring: "#c2410c",
    bg: "#fff3e6",
    badgeBg: "#fff1e6",
    badgeColor: "#c2410c",
  },
  lan: {
    name: "Lan",
    role: "Bạn cùng lớp",
    ring: "#137343",
    bg: "#e8f6ee",
    badgeBg: "#e8f6ee",
    badgeColor: "#137343",
  },
};

function useAnimClock(active: boolean) {
  const [t, setT] = useState(0);
  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !active) {
      setT(0.4);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      setT((now - start) / 1000);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [active]);
  return t;
}

interface Preset {
  skin: string;
  skinDark: string;
  hair: string;
  hairHighlight: string;
  hairStyle: "bun" | "curtain" | "bob";
  top: string;
  topDark: string;
  outfit: "blazer" | "polo" | "scarf";
  glasses: "gold" | "rect" | "none";
  earrings?: boolean;
}

const PRESETS: Record<AvatarWho, Preset> = {
  teacher: {
    skin: "#f3c094",
    skinDark: "#d8a47a",
    hair: "#1b1410",
    hairHighlight: "#3a2d25",
    hairStyle: "bun",
    top: "#004b9b",
    topDark: "#003672",
    outfit: "blazer",
    glasses: "gold",
    earrings: true,
  },
  minh: {
    skin: "#e8a87c",
    skinDark: "#cb8f67",
    hair: "#141418",
    hairHighlight: "#3a3a45",
    hairStyle: "curtain",
    top: "#1f2d52",
    topDark: "#15203b",
    outfit: "polo",
    glasses: "rect",
  },
  lan: {
    skin: "#f6c9a3",
    skinDark: "#d9ac87",
    hair: "#5a321c",
    hairHighlight: "#8a5534",
    hairStyle: "bob",
    top: "#1a7f64",
    topDark: "#13604b",
    outfit: "scarf",
    glasses: "none",
    earrings: true,
  },
};

function renderArm(
  p: Preset,
  side: -1 | 1,
  angleRad: number,
) {
  const deg = (angleRad * 180) / Math.PI;
  const x = side * 50;
  return (
    <g key={side} transform={`translate(${x}, 16) rotate(${deg.toFixed(2)})`}>
      {p.outfit === "polo" ? (
        <>
          <rect x="-14" y="34" width="28" height="64" rx="14" fill={p.skin} />
          <rect x="-17" y="-2" width="34" height="46" rx="14" fill={p.top} />
          <rect x="-17" y="36" width="34" height="8" rx="4" fill={p.topDark} />
        </>
      ) : (
        <>
          <rect x="-14.5" y="-2" width="29" height="96" rx="14.5" fill={p.topDark} />
          {p.outfit === "blazer" && (
            <rect x="-13.5" y="80" width="27" height="9" rx="4" fill="#ffffff" />
          )}
        </>
      )}
      <circle cx="0" cy="100" r="14.5" fill={p.skin} />
    </g>
  );
}

export function AnimatedAvatar({
  who,
  mood = "smile",
  talking = false,
  size = 76,
  animate = true,
  variant = "bust",
  gesture = "explain",
  flip = false,
  className = "",
}: {
  who: AvatarWho;
  mood?: AvatarMood;
  talking?: boolean;
  size?: number;
  animate?: boolean;
  variant?: "bust" | "standing";
  gesture?: "explain" | "point" | "idle";
  flip?: boolean;
  className?: string;
}) {
  const t = useAnimClock(animate && talking);
  const p = PRESETS[who];
  const meta = AVATAR_META[who];

  const isStanding = variant === "standing";
  const phaseOffset = who === "minh" ? 1 : who === "lan" ? 2 : 0;
  const bobY = animate ? Math.sin(t * 1.7 + phaseOffset) * (isStanding ? 2.0 : 1.7) : 0;
  const sway = animate ? Math.sin(t * 1.7 + phaseOffset) * 0.025 : 0;
  const headTilt = talking ? Math.sin(t * 3.1) * 1.8 : mood === "thinking" ? -3.5 : 0;
  const blink = animate && t % 3.9 < 0.12;
  const mouthOpen = talking ? Math.abs(Math.sin(t * 11)) * 8.5 + 1.5 : 0;
  const browLift =
    mood === "surprised"
      ? -5
      : mood === "worried"
        ? -3
        : mood === "thinking"
          ? -2
          : talking && Math.sin(t * 5) > 0.7
            ? -2
            : 0;

  // Arm angles (radians) matching cast.py conventions
  let armLeft = 0.24 + sway;
  let armRight = -0.24 - sway;
  if (isStanding && talking && gesture !== "idle") {
    if (gesture === "point") {
      armRight = -1.16 + Math.sin(t * 4.6) * 0.14;
      armLeft = 0.28 + sway;
    } else {
      armRight = -0.68 + Math.sin(t * 4.1) * 0.18;
      armLeft = 0.52 + Math.cos(t * 3.5) * 0.14;
    }
  }

  const svgContent = (
    <g transform={`translate(0, ${bobY.toFixed(2)}) ${flip ? "scale(-1, 1)" : ""}`}>
      {/* Subtle floor shadow for standing presenter */}
      {isStanding && (
        <ellipse cx="0" cy="134" rx="54" ry="8" fill="rgba(15, 50, 100, 0.12)" />
      )}

      {/* Back hair (for bob) */}
      {p.hairStyle === "bob" && (
        <ellipse cx="0" cy="-42" rx="56" ry="60" fill={p.hair} />
      )}
      {/* Hair bun (for Cô Anh Thư) */}
      {p.hairStyle === "bun" && (
        <g>
          <circle cx="0" cy="-120" r="22" fill={p.hair} />
          <path
            d="M -11 -124 A 12 12 0 0 1 11 -124"
            fill="none"
            stroke={p.hairHighlight}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Arms rendered behind torso shoulders on standing variant */}
      {isStanding && (
        <>
          {renderArm(p, -1, armLeft)}
          {renderArm(p, 1, armRight)}
        </>
      )}

      {/* Torso / Outfit */}
      {isStanding ? (
        <path
          d="M -54 128 L -54 16 C -54 -6 -36 -10 0 -10 C 36 -10 54 -6 54 16 L 54 128 Z"
          fill={p.top}
        />
      ) : (
        <path
          d="M -58 58 L -58 14 C -58 -6 -38 -10 0 -10 C 38 -10 58 -6 58 14 L 58 58 Z"
          fill={p.top}
        />
      )}

      {p.outfit === "blazer" && (
        <g>
          <polygon points="-24,-10 0,52 24,-10" fill="#ffffff" />
          <polygon points="-24,-10 -2,58 -42,28" fill={p.topDark} />
          <polygon points="24,-10 2,58 42,28" fill={p.topDark} />
          <rect x="22" y="24" width="18" height="4.5" rx="2" fill="#6ac5e8" />
          {isStanding && (
            <>
              <circle cx="0" cy="76" r="4" fill={p.topDark} />
              <circle cx="0" cy="98" r="4" fill={p.topDark} />
              <rect x="-54" y="114" width="108" height="16" rx="5" fill="#1e293b" />
            </>
          )}
        </g>
      )}
      {p.outfit === "polo" && (
        <g>
          <rect x="-8" y="-8" width="16" height="50" rx="4" fill={p.topDark} />
          <circle cx="0" cy="12" r="3" fill="#e8e8ee" />
          <circle cx="0" cy="28" r="3" fill="#e8e8ee" />
          <polygon points="-4,-10 -29,-12 -19,14" fill="#2d3f6b" stroke={p.topDark} strokeWidth="1.5" />
          <polygon points="4,-10 29,-12 19,14" fill="#2d3f6b" stroke={p.topDark} strokeWidth="1.5" />
          <text x="-31" y="28" fontSize="11" fontWeight="800" fill="#ffd166" fontFamily="Nunito, sans-serif">
            UW
          </text>
          {isStanding && (
            <rect x="-54" y="112" width="108" height="18" rx="5" fill="#3a3d4a" />
          )}
        </g>
      )}
      {p.outfit === "scarf" && (
        <g>
          <rect x="-34" y="-12" width="68" height="22" rx="11" fill="#f2a93b" />
          <rect x="10" y="6" width="19" height="52" rx="7" fill="#f2a93b" />
          <rect x="10" y="18" width="19" height="4" rx="1.5" fill="#fff3b0" />
          <rect x="10" y="30" width="19" height="4" rx="1.5" fill="#fff3b0" />
          {isStanding && (
            <rect x="-54" y="112" width="108" height="18" rx="5" fill="#2d3140" />
          )}
        </g>
      )}

      {/* Neck */}
      <rect x="-12" y="-26" width="24" height="26" rx="8" fill={p.skinDark} />

      {/* Head group (subtle expressive tilt) */}
      <g transform={`rotate(${headTilt.toFixed(2)}, 0, -24)`}>
        <circle cx="-45" cy="-58" r="10.5" fill={p.skin} />
        <circle cx="-45" cy="-58" r="4.8" fill={p.skinDark} />
        <circle cx="45" cy="-58" r="10.5" fill={p.skin} />
        <circle cx="45" cy="-58" r="4.8" fill={p.skinDark} />

        {p.earrings && (
          <>
            <circle
              cx="-46"
              cy="-42"
              r="3.4"
              fill={who === "teacher" ? "#fff6dc" : "#ffd166"}
              stroke={who === "teacher" ? "#c9a24a" : "none"}
              strokeWidth="1"
            />
            <circle
              cx="46"
              cy="-42"
              r="3.4"
              fill={who === "teacher" ? "#fff6dc" : "#ffd166"}
              stroke={who === "teacher" ? "#c9a24a" : "none"}
              strokeWidth="1"
            />
          </>
        )}

        <ellipse cx="0" cy="-60" rx="44" ry="48.5" fill={p.skin} />

        {p.hairStyle === "bun" && (
          <path d="M -46 -60 C -55 -124 55 -124 46 -60 C 30 -96 -30 -96 -46 -60 Z" fill={p.hair} />
        )}
        {p.hairStyle === "curtain" && (
          <g>
            <path
              d="M -46 -58 C -50 -96 -38 -126 -8 -132 C 22 -136 46 -116 45 -74 C 45 -66 44 -60 43 -58 C 38 -74 26 -83 10 -87 C -4 -90 -12 -94 -16 -100 C -26 -96 -37 -89 -42 -76 C -44 -69 -45 -63 -46 -58 Z"
              fill={p.hair}
            />
            <path
              d="M -16 -100 C -15 -110 -12 -121 -8 -129"
              fill="none"
              stroke={p.hairHighlight}
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.5"
            />
            <path
              d="M -2 -123 C 18 -118 32 -103 37 -85"
              fill="none"
              stroke={p.hairHighlight}
              strokeWidth="4"
              strokeLinecap="round"
              opacity="0.28"
            />
          </g>
        )}
        {p.hairStyle === "bob" && (
          <path d="M -49 -50 C -56 -128 56 -128 49 -50 C 30 -92 -12 -96 -49 -50 Z" fill={p.hair} />
        )}

        {/* Eyebrows */}
        <path
          d={`M -28 ${(-81 + (mood === "worried" ? 3 : 0) + browLift).toFixed(1)} L -8 ${(-79 + (mood === "worried" ? -3 : 0) + browLift).toFixed(1)}`}
          stroke={p.hair}
          strokeWidth="4.2"
          strokeLinecap="round"
        />
        <path
          d={`M 8 ${(-79 + (mood === "worried" ? -3 : 0) + browLift).toFixed(1)} L 28 ${(-81 + (mood === "worried" ? 3 : 0) + browLift).toFixed(1)}`}
          stroke={p.hair}
          strokeWidth="4.2"
          strokeLinecap="round"
        />

        {/* Eyes */}
        {blink ? (
          <>
            <line x1="-26" y1="-62" x2="-10" y2="-62" stroke="#1f2a3d" strokeWidth="3.8" strokeLinecap="round" />
            <line x1="10" y1="-62" x2="26" y2="-62" stroke="#1f2a3d" strokeWidth="3.8" strokeLinecap="round" />
          </>
        ) : (
          <>
            <g transform="translate(-18, -62) scale(1, 1.18)">
              <circle r="7.8" fill="#ffffff" />
              <circle cx={mood === "thinking" ? 2.2 : 1} cy={mood === "thinking" ? -1 : 1} r="5.3" fill="#1f2a3d" />
              <circle cx="3" cy="-2" r="1.8" fill="#ffffff" />
            </g>
            <g transform="translate(18, -62) scale(1, 1.18)">
              <circle r="7.8" fill="#ffffff" />
              <circle cx={mood === "thinking" ? 2.2 : 1} cy={mood === "thinking" ? -1 : 1} r="5.3" fill="#1f2a3d" />
              <circle cx="3" cy="-2" r="1.8" fill="#ffffff" />
            </g>
          </>
        )}

        {/* Glasses */}
        {p.glasses === "gold" && (
          <g fill="none" stroke="#c9a24a" strokeWidth="2.6">
            <circle cx="-18" cy="-61" r="14.5" />
            <circle cx="18" cy="-61" r="14.5" />
            <line x1="-3.5" y1="-63" x2="3.5" y2="-63" />
            <line x1="-32.5" y1="-62" x2="-44" y2="-60" />
            <line x1="32.5" y1="-62" x2="44" y2="-60" />
          </g>
        )}
        {p.glasses === "rect" && (
          <g fill="none" stroke="#8e939c" strokeWidth="3">
            <rect x="-33" y="-73" width="30" height="22" rx="8" />
            <rect x="3" y="-73" width="30" height="22" rx="8" />
            <line x1="-3" y1="-63" x2="3" y2="-63" />
            <line x1="-33" y1="-66" x2="-44" y2="-64" />
            <line x1="33" y1="-66" x2="44" y2="-64" />
          </g>
        )}

        <circle cx="-28" cy="-42" r="6.8" fill="#ff8a80" opacity="0.38" />
        <circle cx="28" cy="-42" r="6.8" fill="#ff8a80" opacity="0.38" />
        <path d="M 0 -56 C -5.5 -46 -4 -42 3 -42" fill="none" stroke={p.skinDark} strokeWidth="3.2" strokeLinecap="round" />

        {/* Mouth: animated ONLY when talking */}
        {talking ? (
          <path
            d={`M -11 -30 C -6 ${(-22 - mouthOpen).toFixed(1)} 6 ${(-22 - mouthOpen).toFixed(1)} 11 -30 Z`}
            fill="#7a2e2e"
          />
        ) : mood === "smile" ? (
          <g>
            <path d="M -12 -30 C -6 -19 6 -19 12 -30 Z" fill="#7a2e2e" />
            <line x1="-8" y1="-29" x2="8" y2="-29" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" />
          </g>
        ) : mood === "neutral" || mood === "thinking" ? (
          <path d="M -9 -29 C -3 -27 3 -27 9 -29" fill="none" stroke="#7a2e2e" strokeWidth="3.8" strokeLinecap="round" />
        ) : mood === "worried" ? (
          <path d="M -10 -25 C -4 -32 4 -32 10 -25" fill="none" stroke="#7a2e2e" strokeWidth="3.8" strokeLinecap="round" />
        ) : (
          <ellipse cx="0" cy="-27" rx="6.2" ry="8" fill="#7a2e2e" />
        )}
      </g>
    </g>
  );

  if (isStanding) {
    return (
      <div
        className={`rt-standing-actor ${talking ? "is-talking" : ""} ${className}`}
        style={{ width: size, height: Math.round(size * 1.18) }}
        aria-label={meta.name}
      >
        <svg viewBox="-106 -148 212 292" width="100%" height="100%" role="img" aria-hidden="true">
          {svgContent}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`rt-avatar-frame ${talking ? "is-talking" : ""} ${className}`}
      style={{
        width: size,
        height: size,
        borderColor: meta.ring,
        background: meta.bg,
        borderWidth: talking ? 3 : 2,
      }}
      aria-label={meta.name}
    >
      <svg viewBox="-72 -148 144 184" width="100%" height="100%" role="img" aria-hidden="true">
        {svgContent}
      </svg>
    </div>
  );
}
