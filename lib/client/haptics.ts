import { getSettings } from "./settings";

const PATTERNS = { tap: 8, good: [12, 40, 18], bad: [30, 30, 30], win: [20, 60, 20, 60, 40] } as const;

export function buzz(kind: keyof typeof PATTERNS = "tap") {
  if (typeof navigator === "undefined" || !("vibrate" in navigator)) return;
  if (!getSettings().vibrate) return;
  try {
    navigator.vibrate(PATTERNS[kind] as number | number[]);
  } catch {}
}
