import type { Game } from "./types";

export const GENERATE_BUDGET_MS = 75_000;
export const MIN_PLAYTEST_MS = 15_000;

export function playtestTimeLeft(startedAt: number) {
  return GENERATE_BUDGET_MS - (Date.now() - startedAt);
}

export function checkedGame(draft: Game, checked: Game | null): Game {
  if (!checked) return draft;
  const usable =
    Array.isArray(checked.setup) &&
    checked.setup.length > 0 &&
    Array.isArray(checked.rules) &&
    checked.rules.length > 0 &&
    Array.isArray(checked.twists) &&
    checked.twists.length > 0 &&
    Array.isArray(checked.objectRoles) &&
    checked.objectRoles.length > 0 &&
    typeof checked.judgedBy === "string" &&
    checked.judgedBy.trim().length > 0;
  if (!usable) return draft;
  return { ...checked, name: draft.name, hook: draft.hook, mechanic: draft.mechanic, rounds: draft.rounds };
}
