import { Allow, parse } from "partial-json";
import type { Game, GameRequest, Mode, RefereeRequest, Ruling, TableObject } from "../types";

async function postJson<T>(url: string, body: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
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
    return { mode: "live", problem: "Can't reach the Rulette server. Check the connection and reload." };
  }
}

export function scanTable(photo: string) {
  return postJson<{ objects: TableObject[]; mode: Mode }>("/api/scan", { photo });
}

export function askReferee(request: RefereeRequest) {
  return postJson<Ruling & { mode: Mode }>("/api/referee", request);
}

export async function streamGame(request: GameRequest, onPartial: (game: Partial<Game>) => void): Promise<Game> {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(request),
  });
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
  const response = await fetch("/api/transcribe", { method: "POST", body: form });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? "Could not hear that. Try again or type it.");
  return (data as { text: string }).text;
}
