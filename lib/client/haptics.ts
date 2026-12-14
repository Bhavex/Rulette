import { getSettings } from "./settings";

const PATTERNS = {
  tap: 8,
  tick: 12,
  good: [12, 40, 18],
  bad: [30, 30, 30],
  deal: [8, 70, 8, 70, 8],
  twist: [24, 70, 24],
  win: [40, 60, 40, 60, 120],
} as const;

export function buzz(kind: keyof typeof PATTERNS = "tap") {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  if (!getSettings().vibrate) return;
  try {
    navigator.vibrate(PATTERNS[kind] as number | number[]);
  } catch {}
}
