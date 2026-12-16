import type { SVGProps } from "react";

export type IconName =
  | "camera"
  | "cards"
  | "mic"
  | "trophy"
  | "keyboard"
  | "scan"
  | "x"
  | "left"
  | "right"
  | "refresh"
  | "dot"
  | "gear"
  | "users"
  | "clock"
  | "dice"
  | "share"
  | "plus"
  | "download"
  | "copy"
  | "check";

const PATHS: Record<IconName, string[]> = {
  copy: ["M9 9h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z", "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"],
  check: ["M20 6 9 17l-5-5"],
  camera: ["M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z", "M12 16a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  cards: ["M5 7h10a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2z", "M8 3h11a2 2 0 0 1 2 2v12"],
  mic: ["M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z", "M19 10v1a7 7 0 0 1-14 0v-1", "M12 18v4"],
  trophy: [
    "M6 9H4.5a2.5 2.5 0 0 1 0-5H6",
    "M18 9h1.5a2.5 2.5 0 0 0 0-5H18",
    "M4 22h16",
    "M10 14.7V17c0 .6-.5 1-1 1.2C7.9 18.8 7 20.2 7 22",
    "M14 14.7V17c0 .6.5 1 1 1.2 1.1.6 2 2 2 3.8",
    "M18 2H6v7a6 6 0 0 0 12 0z",
  ],
  keyboard: ["M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z", "M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"],
  scan: ["M3 7V5a2 2 0 0 1 2-2h2", "M17 3h2a2 2 0 0 1 2 2v2", "M21 17v2a2 2 0 0 1-2 2h-2", "M7 21H5a2 2 0 0 1-2-2v-2", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  x: ["M18 6 6 18", "M6 6l12 12"],
  left: ["M19 12H5", "M12 19l-7-7 7-7"],
  right: ["M5 12h14", "M12 5l7 7-7 7"],
  refresh: ["M21 12a9 9 0 1 1-2.6-6.4L21 8", "M21 3v5h-5"],
  dot: [],
  gear: [
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    "M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  ],
  users: ["M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M2 21a7 7 0 0 1 14 0", "M16 4a4 4 0 0 1 0 8", "M22 21a7 7 0 0 0-4-6.3"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3 2"],
  dice: ["M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z", "M8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01"],
  share: ["M12 3v12", "M8 7l4-4 4 4", "M5 11v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"],
  plus: ["M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z", "M12 8v8M8 12h8"],
  download: ["M12 3v12", "M8 11l4 4 4-4", "M4 21h16"],
};

export function Icon({ name, size = 20, className = "", ...props }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`inline-block shrink-0 ${className}`}
      {...props}
    >
      {name === "dot" ? <circle cx="12" cy="12" r="7" fill="currentColor" stroke="none" /> : PATHS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  );
}

export type SuitName = "spade" | "heart" | "diamond" | "club";

export const SUIT_ORDER: SuitName[] = ["spade", "heart", "diamond", "club"];

export function isRed(suit: SuitName) {
  return suit === "heart" || suit === "diamond";
}

export function Suit({ suit, size = 20, className = "" }: { suit: SuitName; size?: number; className?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={`inline-block shrink-0 ${className}`}>
      {suit === "heart" ? <path d="M12 21s-7.5-4.6-9.5-9.3C1.1 8.4 3.2 5 6.6 5c2 0 3.6 1.1 5.4 3 1.8-1.9 3.4-3 5.4-3 3.4 0 5.5 3.4 4.1 6.7C19.5 16.4 12 21 12 21z" /> : null}
      {suit === "diamond" ? <path d="M12 2l8 10-8 10-8-10z" /> : null}
      {suit === "spade" ? <path d="M12 2C9 6.2 3 9.4 3 14a4.4 4.4 0 0 0 7.4 3.3L9.4 22h5.2l-1-4.7A4.4 4.4 0 0 0 21 14c0-4.6-6-7.8-9-12z" /> : null}
      {suit === "club" ? (
        <>
          <circle cx="12" cy="7" r="4.2" />
          <circle cx="7" cy="13.6" r="4.2" />
          <circle cx="17" cy="13.6" r="4.2" />
          <path d="M10.6 13h2.8l1.2 9H9.4z" />
        </>
      ) : null}
    </svg>
  );
}
