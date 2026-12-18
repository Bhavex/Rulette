import type { DeckFilter } from "@/lib/deck/games";
import type { Game, Minutes, Mood, TableObject } from "@/lib/types";
import { allItems, deleteItem, putItem } from "./db";
import { notePartyGame } from "./party";
import { createStore, useStore } from "./store";

export type CrewMember = { id: string; name: string; color: number; createdAt: number };

type BaseEntry = {
  id: string;
  at: number;
  name: string;
  players: string[];
  scores: number[];
  winners: string[];
  lowestWins: boolean;
  scoreUnit: string;
};

export type TableEntry = BaseEntry & {
  side: "table";
  game: Game;
  photo: string | null;
  minutes: Minutes;
  mood: Mood;
  objects: TableObject[];
};

export type DeckEntry = BaseEntry & { side: "deck"; gameId: string; variations: string[]; filter: DeckFilter };

export type HistoryEntry = TableEntry | DeckEntry;

export type Stats = {
  played: number;
  wins: number;
  rate: number;
  streak: number;
  best: number;
  favourite: string | null;
  last: number | null;
};

type Records = { ready: boolean; crew: CrewMember[]; history: HistoryEntry[] };

const EMPTY: Records = { ready: false, crew: [], history: [] };

export const AVATAR_COLORS = ["#f4b63f", "#6fa287", "#8fb4e8", "#f08a6c", "#c79bf0", "#f2a6b8", "#5fc4c0", "#e3d27a"];

const store = createStore<Records>(() => {
  void refresh();
  return EMPTY;
}, EMPTY);

async function refresh() {
  try {
    const [crew, history] = await Promise.all([allItems<CrewMember>("crews"), allItems<HistoryEntry>("history")]);
    store.set({
      ready: true,
      crew: crew.sort((a, b) => a.createdAt - b.createdAt),
      history: history.sort((a, b) => b.at - a.at),
    });
  } catch {
    store.set({ ...store.get(), ready: true });
  }
}

export function useRecords() {
  return useStore(store);
}

export function resetRecords() {
  store.set({ ready: true, crew: [], history: [] });
}

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const isPlaceholder = (name: string) => !name.trim() || /^(player|team) \d+$/i.test(name.trim());

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  return (parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : parts[0].slice(0, 2)).toUpperCase();
}

export async function addCrew(name: string, color?: number) {
  const clean = name.trim().slice(0, 16);
  const current = store.get();
  if (!clean || current.crew.some((member) => sameName(member.name, clean))) return null;
  const member: CrewMember = { id: makeId(), name: clean, color: color ?? current.crew.length % AVATAR_COLORS.length, createdAt: Date.now() };
  store.set({ ...current, crew: [...current.crew, member] });
  await putItem("crews", member).catch(() => {});
  return member;
}

export async function updateCrew(member: CrewMember) {
  const current = store.get();
  const before = current.crew.find((item) => item.id === member.id);
  const renamed = before && !sameName(before.name, member.name) ? before.name : null;
  const swap = (names: string[]) => names.map((name) => (renamed && sameName(name, renamed) ? member.name : name));
  const touched = renamed
    ? current.history.filter((entry) => entry.players.some((name) => sameName(name, renamed)))
    : [];
  const updated = touched.map((entry) => ({ ...entry, players: swap(entry.players), winners: swap(entry.winners) }) as HistoryEntry);
  store.set({
    ...current,
    crew: current.crew.map((item) => (item.id === member.id ? member : item)),
    history: current.history.map((entry) => updated.find((item) => item.id === entry.id) ?? entry),
  });
  await putItem("crews", member).catch(() => {});
  await Promise.all(updated.map((entry) => putItem("history", entry).catch(() => {})));
}

export async function removeCrew(id: string) {
  const current = store.get();
  store.set({ ...current, crew: current.crew.filter((item) => item.id !== id) });
  await deleteItem("crews", id).catch(() => {});
}

export async function recordGame(entry: Omit<TableEntry, "id" | "at"> | Omit<DeckEntry, "id" | "at">) {
  const full = { ...entry, id: makeId(), at: Date.now() } as HistoryEntry;
  const current = store.get();
  store.set({ ...current, history: [full, ...current.history] });
  notePartyGame(full);
  await putItem("history", full).catch(() => {});
  return full;
}

export async function deleteGame(id: string) {
  const current = store.get();
  store.set({ ...current, history: current.history.filter((item) => item.id !== id) });
  await deleteItem("history", id).catch(() => {});
}

export function statsFor(name: string, history: HistoryEntry[]): Stats {
  const games = history.filter((entry) => entry.players.some((player) => sameName(player, name))).sort((a, b) => a.at - b.at);
  let run = 0;
  let best = 0;
  let wins = 0;
  const counts = new Map<string, number>();
  for (const entry of games) {
    const won = entry.winners.some((winner) => sameName(winner, name));
    if (won) {
      wins += 1;
      run += 1;
      best = Math.max(best, run);
    } else run = 0;
    counts.set(entry.name, (counts.get(entry.name) ?? 0) + 1);
  }
  const favourite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  return {
    played: games.length,
    wins,
    rate: games.length ? Math.round((wins / games.length) * 100) : 0,
    streak: run,
    best,
    favourite,
    last: games.length ? games[games.length - 1].at : null,
  };
}

export function unsavedNames(names: string[], crew: CrewMember[]) {
  const seen: string[] = [];
  for (const name of names) {
    if (isPlaceholder(name)) continue;
    if (crew.some((member) => sameName(member.name, name))) continue;
    if (seen.some((item) => sameName(item, name))) continue;
    seen.push(name.trim());
  }
  return seen;
}

export function whenText(at: number) {
  const days = Math.floor((Date.now() - at) / 86400000);
  const time = new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (days < 1 && new Date(at).getDate() === new Date().getDate()) return `Today, ${time}`;
  if (days < 2) return `Yesterday, ${time}`;
  return new Date(at).toLocaleDateString([], { day: "numeric", month: "short" });
}
