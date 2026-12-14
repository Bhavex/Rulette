import { Allow, parse } from "partial-json";
import type { Game, GameRequest, Mode, Pitch, PitchRequest, RefereeRequest, Ruling, TableObject } from "../types";

export const SLOW_MESSAGE = "The AI is taking too long. Try again, or open the menu and turn on Offline backup.";
export const OFFLINE_MESSAGE = "Can't reach the internet. Open the menu and turn on Offline backup to keep playing.";

async function timedFetch(url: string, init: RequestInit, ms: number) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw new Error(SLOW_MESSAGE);
    throw new Error(OFFLINE_MESSAGE);
  } finally {
    clearTimeout(timer);
  }
}

async function postJson<T>(url: string, body: unknown, ms = 25000): Promise<T> {
  const response = await timedFetch(
    url,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) },
    ms,
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "The referee lost connection. Try again.");
  return data as T;
}

export async function getStatus(): Promise<{ mode: Mode; problem: string | null }> {
  try {
    const response = await fetch("/api/status", { cache: "no-store" });
    const data = (await response.json()) as { mode: Mode; problem: string | null };
    return { mode: data.mode, problem: data.problem ?? null };
  } catch {
    return { mode: "live", problem: OFFLINE_MESSAGE };
  }
}

export function scanTable(photo: string) {
  return postJson<{ objects: TableObject[]; mode: Mode }>("/api/scan", { photo }, 30000);
}

export function getPitches(request: PitchRequest) {
  return postJson<{ pitches: Pitch[]; mode: Mode }>("/api/pitch", request, 58000);
}

export function askReferee(request: RefereeRequest) {
  return postJson<Ruling & { mode: Mode }>("/api/referee", request, 58000);
}

export async function streamGame(request: GameRequest, onPartial: (game: Partial<Game>) => void): Promise<Game> {
  const response = await timedFetch(
    "/api/generate",
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(request) },
    55000,
  );
  if (!response.ok || !response.body) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error ?? "Could not invent a game. Try again.");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    text += decoder.decode(value, { stream: true });
    try {
      onPartial(parse(text, Allow.ALL) as Partial<Game>);
    } catch {}
  }
  const game = JSON.parse(text) as Game;
  onPartial(game);
  return game;
}

export async function transcribe(audio: Blob): Promise<string> {
  const extension = audio.type.includes("mp4") ? "mp4" : audio.type.includes("ogg") ? "ogg" : "webm";
  const form = new FormData();
  form.append("audio", audio, `question.${extension}`);
  const response = await timedFetch("/api/transcribe", { method: "POST", body: form }, 20000);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Could not hear that. Try again or type it.");
  return (data as { text: string }).text;
}
