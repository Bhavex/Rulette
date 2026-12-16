"use client";

import { useDrowsy } from "@/lib/client/drowsy";
import type { RefereeStyle } from "@/lib/referee";

export type RuloMood = "idle" | "listening" | "thinking" | "ruling" | "celebrating";

const INK = "#1e1b18";
const PAPER = "#f8f3e8";
const SUN = "#ffd23f";

const ARMS: Record<RuloMood, string> = {
  idle: "M40 72 L30 92 M80 72 L90 92",
  listening: "M40 72 L30 92 M80 70 Q96 58 84 42",
  thinking: "M40 72 L30 92 M80 72 Q92 70 72 56",
  ruling: "M40 72 L30 92 M80 70 L98 46",
  celebrating: "M40 70 L22 46 M80 70 L98 46",
};

function Eyes({ dx = 0, dy = 0, r = 2.8, blink = false }: { dx?: number; dy?: number; r?: number; blink?: boolean }) {
  return (
    <g className={blink ? "rulo-blink" : undefined} style={{ transformOrigin: "60px 43px" }}>
      <g className={blink ? "rulo-look" : undefined}>
        <circle cx={52 + dx} cy={43 + dy} r={r} fill={INK} />
        <circle cx={68 + dx} cy={43 + dy} r={r} fill={INK} />
      </g>
    </g>
  );
}

function Asleep() {
  return (
    <g>
      <path d="M47 43 Q51.5 47 56 43 M64 43 Q68.5 47 73 43" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      <ellipse className="rulo-snore" cx="60" cy="53" rx="3" ry="2.2" fill={INK} style={{ transformOrigin: "60px 53px" }} />
      <g fontFamily="var(--font-display, serif)" fontWeight="900" fill={INK}>
        <text className="rulo-z" x="88" y="22" fontSize="13">z</text>
        <text className="rulo-z" x="96" y="12" fontSize="17" style={{ animationDelay: "1s" }}>z</text>
        <text className="rulo-z" x="104" y="0" fontSize="21" style={{ animationDelay: "2s", fill: "var(--accent, #d9361f)" }}>Z</text>
      </g>
    </g>
  );
}

function Face({ mood, style }: { mood: RuloMood; style: RefereeStyle }) {
  const accent = { stroke: "var(--accent, #d9361f)" };
  if (mood === "celebrating") {
    return (
      <g>
        <path d="M48 45 Q52 39 56 45 M64 45 Q68 39 72 45" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M51 49 Q60 62 69 49 Z" fill={INK} />
        <path d="M14 36 L8 30 M20 26 L18 18 M106 36 L112 30 M100 26 L102 18" style={accent} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (mood === "listening") {
    return (
      <g>
        <Eyes r={3.4} />
        <ellipse cx="60" cy="52" rx="3" ry="3.6" fill={INK} />
        <path d="M98 30 Q104 38 98 46 M106 24 Q114 38 106 52" fill="none" style={accent} strokeWidth="3" strokeLinecap="round" />
      </g>
    );
  }
  if (mood === "thinking") {
    return (
      <g>
        <Eyes dx={2} dy={-3} />
        <path d="M53 52 L66 50" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <circle className="rulo-dot" cx="96" cy="10" r="5" fill={PAPER} stroke={INK} strokeWidth="2.5" />
        <circle className="rulo-dot" cx="106" cy="0" r="3.5" fill={PAPER} stroke={INK} strokeWidth="2.5" style={{ animationDelay: "200ms" }} />
      </g>
    );
  }
  if (style === "chill") {
    return (
      <g>
        <rect x="45" y="38" width="13" height="9" rx="3" fill={INK} />
        <rect x="62" y="38" width="13" height="9" rx="3" fill={INK} />
        <path d="M58 41 L62 41" stroke={INK} strokeWidth="2.5" />
        <g className={mood === "ruling" ? "rulo-talk" : undefined} style={{ transformOrigin: "60px 52px" }}>
          {mood === "ruling" ? (
            <path d="M53 50 Q60 58 67 50 Z" fill={INK} />
          ) : (
            <path d="M53 52 Q60 56 67 51" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          )}
        </g>
      </g>
    );
  }
  if (style === "strict") {
    return (
      <g>
        <path d="M47 37 L56 37 M64 37 L73 37" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        <Eyes blink={mood === "idle"} />
        {mood === "ruling" ? (
          <g>
            <rect x="55" y="49" width="12" height="7" rx="3.5" fill="#bfc4c9" stroke={INK} strokeWidth="2.2" />
            <path d="M70 52 L80 50" stroke={INK} strokeWidth="1.8" />
          </g>
        ) : (
          <path d="M54 52 L66 52" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        )}
      </g>
    );
  }
  if (style === "dramatic") {
    return (
      <g>
        <path d="M46 37 Q51 31 56 36 M64 36 Q69 31 74 37" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <Eyes r={3.2} blink={mood === "idle"} />
        <g className={mood === "ruling" ? "rulo-talk" : undefined} style={{ transformOrigin: "60px 52px" }}>
          {mood === "ruling" ? (
            <path d="M53 50 Q60 60 67 50 Z" fill={INK} />
          ) : (
            <path d="M53 51 Q60 57 67 51" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          )}
        </g>
        {mood === "ruling" ? (
          <path d="M8 50 L0 46 M8 60 L-2 60 M112 50 L120 46 M112 60 L122 60" style={accent} strokeWidth="3" strokeLinecap="round" />
        ) : null}
      </g>
    );
  }
  return null;
}

export function Rulo({
  mood = "idle",
  style = "dramatic",
  size = 96,
  className = "",
}: {
  mood?: RuloMood;
  style?: RefereeStyle;
  size?: number;
  className?: string;
}) {
  const arms = style === "dramatic" && mood === "ruling" ? "M40 70 L16 58 M80 70 L104 58" : style === "chill" && mood !== "celebrating" && mood !== "listening" && mood !== "thinking" ? "M40 72 L30 92 M80 72 L74 92" : ARMS[mood];
  const card = mood === "ruling" && style === "strict";
  const fill = { fill: "var(--accent, #d9361f)" };
  const drowsy = useDrowsy(mood === "idle");
  const asleep = mood === "idle" && drowsy.asleep;
  const body = asleep ? "rulo-doze" : mood === "celebrating" ? "" : "rulo-breathe";
  return (
    <span
      role="img"
      aria-label={`Rulo the referee, ${mood}`}
      key={mood === "idle" && drowsy.woke && !asleep ? `woke-${drowsy.woke}` : "rulo"}
      className={`relative inline-grid shrink-0 place-items-center ${mood === "celebrating" ? "rulo-bounce" : mood === "listening" ? "rulo-tilt" : mood === "idle" && drowsy.woke && !asleep ? "rulo-jolt" : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="-14 -12 148 148" width={size} height={size} className="relative overflow-visible">
        <ellipse cx="60" cy="120" rx="30" ry="4" fill={INK} opacity="0.2" />
        <g className={body} style={{ transformOrigin: "60px 118px" }}>
        <path d="M51 98 L48 116 M69 98 L72 116" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        <ellipse cx="45" cy="117" rx="6" ry="3.2" fill={INK} />
        <ellipse cx="75" cy="117" rx="6" ry="3.2" fill={INK} />
        <path d={arms} stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {card ? <rect x="92" y="24" width="18" height="24" rx="3" fill={SUN} stroke={INK} strokeWidth="3" transform="rotate(14 101 36)" /> : null}
        <rect x="41" y="65" width="44" height="37" rx="11" style={fill} />
        <rect x="38" y="62" width="44" height="37" rx="11" fill={PAPER} stroke={INK} strokeWidth="3" />
        <path d="M47 64 v33 M56 63 v35 M65 63 v35 M74 64 v33" stroke={INK} strokeWidth="4.5" />
        <circle cx="63" cy="40" r="22" style={fill} />
        <circle cx="60" cy="37" r="22" fill={PAPER} stroke={INK} strokeWidth="3" />
        <path d="M38.5 33 Q40 14 60 14.5 Q80 14 81.5 33 Z" fill={INK} />
        <path d="M60 33 L92 31" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        {asleep ? <Asleep /> : <Face mood={mood} style={style} />}
        </g>
      </svg>
    </span>
  );
}
