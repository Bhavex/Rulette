import type { RefereeStyle } from "@/lib/referee";

export type RuloMood = "idle" | "listening" | "thinking" | "ruling" | "celebrating";

const INK = "#1d1a16";

function Brows({ style, mood }: { style: RefereeStyle; mood: RuloMood }) {
  if (mood === "celebrating") return null;
  const lift = mood === "listening" ? -5 : 0;
  if (style === "strict") {
    return (
      <g stroke={INK} strokeWidth="5" strokeLinecap="round">
        <path d={`M30 ${40 + lift} L48 ${42 + lift}`} />
        <path d={`M72 ${42 + lift} L90 ${40 + lift}`} />
      </g>
    );
  }
  if (style === "dramatic") {
    return (
      <g stroke={INK} strokeWidth="4.5" strokeLinecap="round" fill="none">
        <path d={`M29 ${42 + lift} Q39 ${30 + lift} 49 ${38 + lift}`} />
        <path d={`M71 ${38 + lift} Q81 ${30 + lift} 91 ${42 + lift}`} />
      </g>
    );
  }
  return (
    <g stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none">
      <path d={`M31 ${41 + lift} Q40 ${38 + lift} 48 ${41 + lift}`} />
      <path d={`M72 ${41 + lift} Q80 ${38 + lift} 89 ${41 + lift}`} />
    </g>
  );
}

function Eyes({ style, mood }: { style: RefereeStyle; mood: RuloMood }) {
  if (mood === "celebrating") {
    return (
      <g stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M31 57 Q39 47 47 57" />
        <path d="M73 57 Q81 47 89 57" />
      </g>
    );
  }
  const look = mood === "thinking" ? { x: 4, y: -4 } : { x: 0, y: 0 };
  const big = mood === "listening";
  const ry = style === "chill" && mood !== "listening" ? 5 : big ? 9 : 7.5;
  return (
    <g className={mood === "idle" ? "rulo-blink" : undefined} style={{ transformOrigin: "60px 56px" }}>
      <ellipse cx={39 + look.x} cy={56 + look.y} rx={big ? 7.5 : 6} ry={ry} fill={INK} />
      <ellipse cx={81 + look.x} cy={56 + look.y} rx={big ? 7.5 : 6} ry={ry} fill={INK} />
      <circle cx={41 + look.x} cy={53 + look.y} r="2" fill="#fff" />
      <circle cx={83 + look.x} cy={53 + look.y} r="2" fill="#fff" />
      {style === "chill" && mood !== "listening" ? (
        <g stroke={INK} strokeWidth="3" strokeLinecap="round">
          <path d={`M31 ${51 + look.y} L47 ${51 + look.y}`} />
          <path d={`M73 ${51 + look.y} L89 ${51 + look.y}`} />
        </g>
      ) : null}
    </g>
  );
}

function Mouth({ style, mood }: { style: RefereeStyle; mood: RuloMood }) {
  if (mood === "celebrating") {
    return (
      <g>
        <path d="M40 72 Q60 98 80 72 Z" fill={INK} />
        <path d="M50 84 Q60 90 70 84 Q60 94 50 84 Z" fill="#e8553a" />
      </g>
    );
  }
  if (mood === "listening") return <ellipse cx="60" cy="80" rx="6" ry="7" fill={INK} />;
  if (mood === "thinking") return <path d="M48 80 L70 76" stroke={INK} strokeWidth="5" strokeLinecap="round" />;
  if (mood === "ruling") {
    return (
      <g className="rulo-talk" style={{ transformOrigin: "60px 78px" }}>
        <path d={style === "strict" ? "M46 74 L74 74 L70 84 L50 84 Z" : "M44 73 Q60 92 76 73 Z"} fill={INK} />
      </g>
    );
  }
  if (style === "strict") return <path d="M47 79 L73 79" stroke={INK} strokeWidth="5" strokeLinecap="round" />;
  return <path d={style === "chill" ? "M46 76 Q60 88 74 76" : "M45 75 Q60 90 75 75"} stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />;
}

function Accessory({ style }: { style: RefereeStyle }) {
  if (style === "strict") {
    return (
      <g>
        <path d="M20 104 Q60 126 100 104 L100 120 L20 120 Z" fill="#fffaf0" />
        {[28, 44, 60, 76, 92].map((x) => (
          <rect key={x} x={x - 4} y="104" width="8" height="16" fill={INK} />
        ))}
        <path d="M74 110 Q86 114 94 104" stroke={INK} strokeWidth="2" fill="none" />
        <rect x="92" y="96" width="18" height="11" rx="4.5" fill="#c9ced3" stroke={INK} strokeWidth="2" />
        <circle cx="105" cy="101.5" r="2.2" fill={INK} />
      </g>
    );
  }
  if (style === "dramatic") {
    return (
      <g>
        <path d="M60 106 L42 96 L42 116 Z M60 106 L78 96 L78 116 Z" fill="#e8553a" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <circle cx="60" cy="106" r="5" fill="#b9361f" stroke={INK} strokeWidth="2.5" />
        <path d="M100 16 L103 24 L111 27 L103 30 L100 38 L97 30 L89 27 L97 24 Z" fill="#fff" />
        <path d="M16 30 L18 35 L23 37 L18 39 L16 44 L14 39 L9 37 L14 35 Z" fill="#fff" opacity="0.8" />
      </g>
    );
  }
  return (
    <g fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round">
      <path d="M14 60 Q14 6 60 6 Q106 6 106 60" />
      <rect x="4" y="52" width="16" height="26" rx="7" fill="#5fc4c0" strokeWidth="3" />
      <rect x="100" y="52" width="16" height="26" rx="7" fill="#5fc4c0" strokeWidth="3" />
    </g>
  );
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
  return (
    <span
      role="img"
      aria-label={`Rulo the referee, ${mood}`}
      className={`relative inline-grid shrink-0 place-items-center ${mood === "celebrating" ? "rulo-bounce" : mood === "listening" ? "rulo-tilt" : ""} ${className}`}
      style={{ width: size, height: size }}
    >
      {mood === "listening" ? <span className="mic-pulse absolute inset-[8%] rounded-full" /> : null}
      <svg viewBox="0 0 120 120" width={size} height={size} className="relative overflow-visible">
        <defs>
          <radialGradient id="rulo-gold" cx="0.38" cy="0.3" r="0.8">
            <stop offset="0" stopColor="#ffe08a" />
            <stop offset="0.5" stopColor="#f4b63f" />
            <stop offset="1" stopColor="#c48a22" />
          </radialGradient>
        </defs>
        <ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity="0.18" />
        <circle cx="60" cy="62" r="48" fill="url(#rulo-gold)" stroke={INK} strokeWidth="3.5" />
        <circle cx="60" cy="62" r="41" fill="none" stroke="#fff" strokeOpacity="0.35" strokeWidth="2.5" />
        {mood === "celebrating" ? (
          <g fill="#f08a6c" opacity="0.7">
            <ellipse cx="28" cy="70" rx="7" ry="4.5" />
            <ellipse cx="92" cy="70" rx="7" ry="4.5" />
          </g>
        ) : null}
        <Brows style={style} mood={mood} />
        <Eyes style={style} mood={mood} />
        <Mouth style={style} mood={mood} />
        <Accessory style={style} />
        {mood === "thinking" ? (
          <g fill="#fffaf0" stroke={INK} strokeWidth="2">
            <circle className="rulo-dot" cx="98" cy="22" r="5" style={{ animationDelay: "0ms" }} />
            <circle className="rulo-dot" cx="110" cy="10" r="4" style={{ animationDelay: "180ms" }} />
            <circle className="rulo-dot" cx="118" cy="0" r="3" style={{ animationDelay: "360ms" }} />
          </g>
        ) : null}
      </svg>
    </span>
  );
}
