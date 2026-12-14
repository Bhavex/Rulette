"use client";

import { AVATAR_COLORS, initials, sameName, useRecords } from "@/lib/client/records";

function hash(text: string) {
  let value = 0;
  for (const character of text.toLowerCase()) value = (value * 31 + character.charCodeAt(0)) >>> 0;
  return value;
}

export function colorFor(name: string) {
  return hash(name) % AVATAR_COLORS.length;
}

export function Avatar({ name, color, size = 44, className = "" }: { name: string; color?: number; size?: number; className?: string }) {
  const tone = AVATAR_COLORS[(color ?? colorFor(name)) % AVATAR_COLORS.length];
  const pattern = hash(name) % 4;
  const id = `p${hash(name)}`;
  return (
    <span
      aria-hidden
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full font-display font-extrabold text-ink ${className}`}
      style={{ width: size, height: size, background: tone, fontSize: Math.round(size * 0.38) }}
    >
      <svg className="absolute inset-0 h-full w-full opacity-25" viewBox="0 0 40 40">
        <defs>
          <pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform={pattern === 0 ? "rotate(45)" : undefined}>
            {pattern === 0 ? <rect width="3" height="8" fill="#1d1a16" /> : null}
            {pattern === 1 ? <circle cx="4" cy="4" r="1.6" fill="#1d1a16" /> : null}
            {pattern === 2 ? <path d="M0 8 L8 0" stroke="#1d1a16" strokeWidth="1.4" /> : null}
          </pattern>
        </defs>
        {pattern === 3 ? (
          <g fill="none" stroke="#1d1a16" strokeWidth="1.6">
            <circle cx="20" cy="20" r="17" />
            <circle cx="20" cy="20" r="11" />
          </g>
        ) : (
          <rect width="40" height="40" fill={`url(#${id})`} />
        )}
      </svg>
      <span className="relative leading-none">{initials(name)}</span>
    </span>
  );
}

export function PlayerAvatar({ name, size = 44, className = "" }: { name: string; size?: number; className?: string }) {
  const { crew } = useRecords();
  const member = crew.find((item) => sameName(item.name, name));
  return <Avatar name={name} color={member?.color} size={size} className={className} />;
}
