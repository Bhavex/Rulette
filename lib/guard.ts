import { MECHANICS, TRAITS, type GameRequest, type Minutes, type PitchRequest, type RefereeRequest } from "./types";

export type Route = "scan" | "pitch" | "generate" | "referee" | "transcribe" | "speak";

const LIMITS: Record<Route, { limit: number; windowMs: number }> = {
  scan: { limit: 30, windowMs: 10 * 60 * 1000 },
  pitch: { limit: 40, windowMs: 10 * 60 * 1000 },
  generate: { limit: 40, windowMs: 10 * 60 * 1000 },
  referee: { limit: 150, windowMs: 10 * 60 * 1000 },
  transcribe: { limit: 150, windowMs: 10 * 60 * 1000 },
  speak: { limit: 300, windowMs: 10 * 60 * 1000 },
};

export const TOO_MANY =
  "Rulo needs a breather: too many requests from this network. Wait a minute and try again, or open the menu and turn on Offline backup.";

const buckets = new Map<string, { count: number; resetAt: number }>();

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "local";
}

export function rateLimited(request: Request, route: Route) {
  const { limit, windowMs } = LIMITS[route];
  const now = Date.now();
  const key = `${route}:${clientKey(request)}`;
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    if (buckets.size > 5000) for (const [stale, value] of buckets) if (value.resetAt <= now) buckets.delete(stale);
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

export function tooMany() {
  return Response.json({ error: TOO_MANY }, { status: 429, headers: { "Retry-After": "60" } });
}

export class BadRequest extends Error {}

export async function readJson(request: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new BadRequest("That request is too big. Try a smaller photo.");
  const text = await request.text();
  if (text.length > maxBytes) throw new BadRequest("That request is too big. Try a smaller photo.");
  try {
    return JSON.parse(text);
  } catch {
    throw new BadRequest("The app sent something it couldn't read. Refresh and try again.");
  }
}

const PHOTO_MAX = 3_000_000;
const PHOTO_PATTERN = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function fail(message: string): never {
  throw new BadRequest(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown, max: number, field: string, allowEmpty = false) {
  if (typeof value !== "string") fail(`${field} is missing.`);
  const trimmed = value.trim();
  if (!allowEmpty && !trimmed) fail(`${field} is empty.`);
  if (trimmed.length > max) fail(`${field} is too long.`);
  return trimmed;
}

function list<T>(value: unknown, max: number, field: string, each: (item: unknown, index: number) => T, min = 0) {
  if (!Array.isArray(value)) fail(`${field} is missing.`);
  if (value.length < min) fail(`${field} needs at least ${min}.`);
  if (value.length > max) fail(`${field} has too many items.`);
  return value.map(each);
}

function oneOf<T extends string>(value: unknown, options: readonly T[], field: string): T {
  if (typeof value !== "string" || !options.includes(value as T)) fail(`${field} isn't valid.`);
  return value as T;
}

function whole(value: unknown, min: number, max: number, field: string) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < min || value > max) fail(`${field} isn't valid.`);
  return value;
}

export function photo(value: unknown) {
  if (typeof value !== "string") fail("Send a photo of the table.");
  if (value.length > PHOTO_MAX) fail("That photo is too big. Try again from a little further away.");
  if (!PHOTO_PATTERN.test(value)) fail("Send a photo of the table.");
  return value;
}

function minutes(value: unknown): Minutes {
  if (value === 5 || value === 10 || value === 15) return value;
  fail("Game length isn't valid.");
}

function objects(value: unknown) {
  return list(value, 40, "Objects", (item) => {
    if (!isRecord(item)) fail("Objects aren't valid.");
    return {
      name: text(item.name, 60, "Object name"),
      count: whole(item.count, 1, 99, "Object count"),
      traits: list(item.traits, TRAITS.length, "Object traits", (trait) => oneOf(trait, TRAITS, "Object trait")),
      safe: item.safe === true,
    };
  });
}

function players(value: unknown) {
  return list(value, 8, "Players", (item) => text(item, 30, "Player name"), 2);
}

function avoid(value: unknown) {
  if (value === undefined) return [];
  return list(value, 30, "Earlier games", (item) => text(item, 80, "Earlier game", true));
}

function strings(value: unknown, max: number, length: number, field: string) {
  return list(value, max, field, (item) => text(item, length, field, true));
}

export function pitchRequest(body: unknown): PitchRequest {
  if (!isRecord(body)) fail("The app sent something it couldn't read.");
  return {
    objects: objects(body.objects),
    players: players(body.players),
    minutes: minutes(body.minutes),
    mood: oneOf(body.mood, ["competitive", "chaotic"] as const, "Mood"),
    avoid: avoid(body.avoid),
  };
}

export function gameRequest(body: unknown): GameRequest {
  const base = pitchRequest(body);
  const raw = isRecord(body) ? body.pitch : null;
  if (raw === undefined || raw === null) return { ...base, pitch: null };
  if (!isRecord(raw)) fail("The picked game isn't valid.");
  return {
    ...base,
    pitch: {
      name: text(raw.name, 80, "Game name"),
      hook: text(raw.hook, 300, "Game hook", true),
      mechanic: oneOf(raw.mechanic, MECHANICS, "Game type"),
      howItPlays: text(raw.howItPlays, 300, "How it plays", true),
      objectsUsed: strings(raw.objectsUsed, 12, 60, "Objects used"),
    },
  };
}

export function refereeRequest(body: unknown): RefereeRequest {
  if (!isRecord(body)) fail("The app sent something it couldn't read.");
  const game = body.game;
  if (!isRecord(game)) fail("The rule card is missing.");
  const names = players(body.players);
  return {
    style: body.style === undefined ? undefined : oneOf(body.style, ["strict", "dramatic", "chill"] as const, "Referee style"),
    game: {
      name: text(game.name, 80, "Game name"),
      hook: text(game.hook, 300, "Game hook", true),
      mechanic: oneOf(game.mechanic, MECHANICS, "Game type"),
      rounds: whole(game.rounds, 1, 30, "Rounds"),
      setup: strings(game.setup, 6, 400, "Setup"),
      rules: strings(game.rules, 8, 300, "Rules"),
      whatIf: strings(game.whatIf ?? [], 6, 300, "What if"),
      winCondition: text(game.winCondition, 300, "Win condition", true),
      scoreUnit: text(game.scoreUnit, 40, "Score unit", true),
      lowestWins: game.lowestWins === true,
      judgedBy: text(game.judgedBy, 300, "Judged by", true),
      objectRoles: list(game.objectRoles, 12, "Object roles", (item) => {
        if (!isRecord(item)) fail("Object roles aren't valid.");
        return { object: text(item.object, 60, "Object"), role: text(item.role, 300, "Role", true) };
      }),
      twists: list(game.twists, 6, "Twists", (item) => {
        if (!isRecord(item)) fail("Twists aren't valid.");
        return { title: text(item.title, 80, "Twist title"), effect: text(item.effect, 300, "Twist", true) };
      }),
    },
    players: names,
    scores: list(body.scores, names.length, "Scores", (item) => {
      if (typeof item !== "number" || !Number.isFinite(item) || Math.abs(item) > 100000) fail("Scores aren't valid.");
      return item;
    }),
    round: whole(body.round, 0, 30, "Round"),
    activeTwist:
      body.activeTwist === null || body.activeTwist === undefined
        ? null
        : isRecord(body.activeTwist)
          ? { title: text(body.activeTwist.title, 80, "Twist title"), effect: text(body.activeTwist.effect, 300, "Twist", true) }
          : fail("The twist isn't valid."),
    houseRules: strings(body.houseRules ?? [], 20, 300, "House rules"),
    history: list(body.history ?? [], 20, "Earlier rulings", (item) => {
      if (!isRecord(item)) fail("Earlier rulings aren't valid.");
      return { q: text(item.q, 600, "Earlier question", true), a: text(item.a, 600, "Earlier ruling", true) };
    }),
    question: text(body.question, 600, "Question"),
    photo: body.photo === null || body.photo === undefined ? null : photo(body.photo),
  };
}

export function speakRequest(body: unknown) {
  if (!isRecord(body)) fail("Nothing to say.");
  return {
    text: text(body.text, 600, "Spoken text"),
    style: body.style === undefined || body.style === null ? undefined : oneOf(body.style, ["strict", "dramatic", "chill"] as const, "Referee style"),
  };
}

export const AUDIO_MAX = 4_000_000;

export function audioFile(value: FormDataEntryValue | null) {
  if (!(value instanceof File) || value.size === 0) fail("No audio received.");
  if (value.size > AUDIO_MAX) fail("That recording is too long. Keep questions under a minute.");
  if (value.type && !value.type.startsWith("audio/") && !value.type.startsWith("video/")) fail("That recording isn't audio.");
  return value;
}
