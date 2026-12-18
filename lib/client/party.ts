import type { Minutes, TableObject } from "@/lib/types";
import type { HistoryEntry } from "./records";
import type { Side } from "./settings";
import { createStore, useStore } from "./store";

export type PartyMode = "tournament" | "teams" | "quickfire";

export type Team = { name: string; members: string[] };

export type PartyResult = {
  historyId: string;
  name: string;
  side: Side;
  winners: string[];
  points: Record<string, number>;
  at: number;
};

export type Party = {
  id: string;
  mode: PartyMode;
  players: string[];
  teams: Team[] | null;
  target: number;
  results: PartyResult[];
  pending: { side: Side; since: number } | null;
  objects: TableObject[] | null;
  startedAt: number;
  finishedAt: number | null;
};

export type Standing = { name: string; points: number; wins: number; members: string[] };

export const QUICK_MINUTES: Minutes = 5;
export const TEAM_TARGET = 3;
const KEY = "rulette-party";
const PLACE_POINTS = [3, 2, 1];

export const MODES: Record<PartyMode, { title: string; kicker: string; line: string }> = {
  tournament: {
    title: "Tournament night",
    kicker: "3 to 5 games",
    line: "Play a run of games. Every game hands out 3, 2 and 1 points, and the leaderboard crowns a champion.",
  },
  teams: {
    title: "Team battle",
    kicker: `First to ${TEAM_TARGET} wins`,
    line: "Split the crew into two teams. Every game is team against team until one side takes three.",
  },
  quickfire: {
    title: "Quick-fire",
    kicker: "5-minute games",
    line: "Short games back to back. Rulo picks each one from the same table, so it's just tap and play.",
  },
};

export const TEAM_NAMES = [
  "Pocket Rockets",
  "Coin Flippers",
  "Table Titans",
  "Cup Crusaders",
  "Eraser Heads",
  "Key Masters",
  "Cap Bandits",
  "Pen Pals",
  "Loose Change",
  "Wobble Squad",
];

function read(): Party | null {
  if (typeof window === "undefined") return null;
  try {
    const text = window.localStorage.getItem(KEY);
    return text ? (JSON.parse(text) as Party) : null;
  } catch {
    return null;
  }
}

const store = createStore<Party | null>(read, null);

function save(next: Party | null) {
  store.set(next);
  try {
    if (next) window.localStorage.setItem(KEY, JSON.stringify(next));
    else window.localStorage.removeItem(KEY);
  } catch {}
}

export function useParty() {
  return useStore(store);
}

export function getParty() {
  return store.get();
}

function same(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function competitors(party: Party) {
  return party.teams ? party.teams.map((team) => team.name) : party.players;
}

export function startParty(input: { mode: PartyMode; players: string[]; teams: Team[] | null; target: number }) {
  save({
    id: makeId(),
    mode: input.mode,
    players: input.players,
    teams: input.teams,
    target: input.target,
    results: [],
    pending: null,
    objects: null,
    startedAt: Date.now(),
    finishedAt: null,
  });
}

export function markPending(side: Side) {
  const party = store.get();
  if (!party || party.finishedAt) return;
  save({ ...party, pending: { side, since: Date.now() } });
}

export function clearPending() {
  const party = store.get();
  if (party) save({ ...party, pending: null });
}

export function endParty() {
  const party = store.get();
  if (party && !party.finishedAt) save({ ...party, pending: null, finishedAt: Date.now() });
}

export function closeParty() {
  save(null);
}

export function pointsFor(entry: HistoryEntry, names: string[], teamMode: boolean) {
  const points: Record<string, number> = {};
  if (teamMode) {
    for (const name of names) points[name] = entry.winners.some((winner) => same(winner, name)) ? 1 : 0;
    return points;
  }
  const scored = names.map((name) => {
    const index = entry.players.findIndex((player) => same(player, name));
    return { name, score: index >= 0 ? (entry.scores[index] ?? 0) : null };
  });
  const values = [...new Set(scored.filter((item) => item.score !== null).map((item) => item.score as number))].sort((a, b) =>
    entry.lowestWins ? a - b : b - a,
  );
  for (const item of scored) {
    const place = item.score === null ? -1 : values.indexOf(item.score);
    points[item.name] = place >= 0 && place < PLACE_POINTS.length ? PLACE_POINTS[place] : 0;
  }
  return points;
}

export function standings(party: Party): Standing[] {
  const names = competitors(party);
  return names
    .map((name) => ({
      name,
      points: party.results.reduce((total, result) => total + (result.points[name] ?? 0), 0),
      wins: party.results.filter((result) => result.winners.some((winner) => same(winner, name))).length,
      members: party.teams?.find((team) => same(team.name, name))?.members ?? [],
    }))
    .sort((a, b) => b.points - a.points || b.wins - a.wins);
}

export function isDone(party: Party) {
  if (party.mode === "tournament") return party.results.length >= party.target;
  if (party.mode === "teams") return standings(party).some((standing) => standing.points >= party.target);
  return false;
}

export function notePartyGame(entry: HistoryEntry) {
  const party = store.get();
  if (!party || party.finishedAt || !party.pending || entry.at < party.pending.since) return;
  const names = competitors(party);
  const result: PartyResult = {
    historyId: entry.id,
    name: entry.name,
    side: entry.side,
    winners: entry.winners,
    points: pointsFor(entry, names, Boolean(party.teams)),
    at: entry.at,
  };
  const next: Party = {
    ...party,
    results: [...party.results, result],
    pending: null,
    objects: entry.side === "table" ? entry.objects : party.objects,
  };
  save(isDone(next) ? { ...next, finishedAt: Date.now() } : next);
}

export function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const pick = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[pick]] = [copy[pick], copy[index]];
  }
  return copy;
}

export function splitTeams(players: string[], rating: ((name: string) => number) | null): string[][] {
  const order = rating ? shuffle(players).sort((a, b) => rating(b) - rating(a)) : shuffle(players);
  const teams: string[][] = [[], []];
  order.forEach((name, index) => {
    const round = Math.floor(index / 2);
    const slot = round % 2 === 0 ? index % 2 : 1 - (index % 2);
    teams[slot].push(name);
  });
  return teams;
}

export function teamNames() {
  return shuffle(TEAM_NAMES).slice(0, 2);
}
