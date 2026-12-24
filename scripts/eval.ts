import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import OpenAI from "openai";
import { configProblem, describeError, models, openai, type Effort } from "../lib/ai";
import { GAME_PROMPT, PITCH_PROMPT, PLAYTEST_PROMPT, gameInput, pitchInput, playtestInput } from "../lib/prompts";
import { GENERATE_BUDGET_MS, MIN_PLAYTEST_MS, checkedGame } from "../lib/playtest";
import { bestPitches, plainPitch } from "../lib/pitches";
import { gameSchema, pitchSchema } from "../lib/schemas";
import type { Game, GameRequest, Mechanic, Minutes, Mood, ScoredPitch, TableObject, Trait } from "../lib/types";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

type Table = { id: string; players: string[]; mood: Mood; minutes: Minutes; objects: TableObject[] };
type Usage = { input: number; output: number; reasoning: number; cached: number };
type Call<T> = { data: T; ms: number; usage: Usage };

const CRITERIA = [
  { key: "tableDecides", short: "Table", label: "Photo can settle every result" },
  { key: "clearScoring", short: "Score", label: "Clear scoring" },
  { key: "firstTimePlayer", short: "Follow", label: "First-time player can follow" },
  { key: "objectRoles", short: "Roles", label: "Every object has a real role" },
  { key: "twists", short: "Twist", label: "Twists change something" },
  { key: "fun", short: "Fun", label: "Fun" },
] as const;

type CriterionKey = (typeof CRITERIA)[number]["key"];

const SHORT_MECHANIC: Record<Mechanic, string> = {
  flick_and_aim: "flick",
  stack_and_balance: "stack",
  bluff_and_hide: "bluff",
  memory: "memory",
  speed_and_reaction: "speed",
  trading: "trade",
  push_your_luck: "luck",
};
type Grade = { scores: Record<CriterionKey, number>; reasons: Record<CriterionKey, string>; biggestProblem: string };

const piece = (name: string, count: number, traits: Trait[], safe = true): TableObject => ({ name, count, traits, safe });
const coin = (count: number) => piece("coin", count, ["flip", "stack", "slide", "flick", "spin"]);
const cap = (count: number) => piece("bottle cap", count, ["flip", "flick", "slide", "stack", "contain"]);
const cup = (count: number) => piece("steel cup", count, ["contain", "hide", "balance", "stack"]);
const key = (count: number) => piece("house key", count, ["slide", "spin"]);
const eraser = (count: number) => piece("eraser", count, ["stack", "slide", "balance"]);
const card = (count: number) => piece("playing card", count, ["flip", "hide", "slide", "stack"]);
const pen = (count: number) => piece("pen", count, ["roll", "spin", "balance"]);

const TABLES: Table[] = [
  { id: "coins-caps-cup", players: ["Aarav", "Diya"], mood: "competitive", minutes: 5, objects: [coin(5), cap(2), cup(1)] },
  { id: "cards-coins-eraser", players: ["Ishaan", "Meera", "Kabir", "Zoya"], mood: "chaotic", minutes: 10, objects: [card(20), coin(3), eraser(1)] },
  { id: "keys-coins-caps-pen", players: ["Rohan", "Ananya", "Vikram"], mood: "competitive", minutes: 10, objects: [key(2), coin(4), cap(3), eraser(2), pen(1)] },
  { id: "cups-and-coins", players: ["Neha", "Arjun"], mood: "chaotic", minutes: 5, objects: [cup(3), coin(6)] },
  { id: "cards-caps-key-cup", players: ["Sana", "Dev", "Priya", "Kunal", "Tara"], mood: "competitive", minutes: 15, objects: [card(10), cap(4), key(1), cup(1)] },
  { id: "desk-drawer", players: ["Aditi", "Rahul", "Simran", "Yash", "Nisha", "Omar"], mood: "chaotic", minutes: 10, objects: [eraser(3), pen(2), coin(2), cap(1)] },
  { id: "full-table", players: ["Kavya", "Arnav", "Riya", "Siddharth"], mood: "competitive", minutes: 15, objects: [coin(8), card(6), cup(2), eraser(1), key(1), cap(2)] },
  { id: "caps-only", players: ["Tanvi", "Harsh", "Mira"], mood: "chaotic", minutes: 5, objects: [cap(6), coin(1)] },
  { id: "keys-eraser-cards", players: ["Leela", "Farhan"], mood: "competitive", minutes: 10, objects: [key(3), eraser(1), card(4)] },
  {
    id: "with-unsafe-glass",
    players: ["Asha", "Ravi", "Meera", "Kiran", "Jay", "Pooja"],
    mood: "chaotic",
    minutes: 15,
    objects: [coin(4), cup(1), cap(2), eraser(1), key(1), piece("glass of water", 1, ["contain"], false)],
  },
];

const GRADE_PROMPT = `You are a strict playtester grading a physical party game that an app invented from objects on a table. A phone lies face-up on the table, answers rule questions by voice and can judge one photo of the table when players disagree. The app deals one twist card per round automatically from round 2, so a game does not need to explain how twists are chosen or dealt.

Score each criterion from 1 to 10 as a whole number. 10 means flawless, 7 means good with small issues, 4 means a real problem players would hit, 1 means broken.
- tableDecides: any scoring moment or dispute can be settled by a photo taken at that moment (Snap to settle), and players tap points onto the phone's scoreboard as they win them. Results are physical states (up or fallen, face up or down, on or off, touching or not, how many). Nothing depends on spoken guesses, memory, claims, timing or fine distances. Do not require a single end-of-round photo to prove what happened earlier.
- clearScoring: the scoreboard counts exactly what decides the winner, the scoreUnit matches the rules, each scoring rule says how much is gained or lost, and lowestWins matches the winCondition.
- firstTimePlayer: someone who has never seen the game can follow the setup and rules after one read, without asking a question. Rules use everyday words and full sentences, no line is crammed with conditions, setup, rules, whatIf and objectRoles never disagree, and the round end is clear. Score 4 or less if any line needs a second read.
- objectRoles: every object in objectRoles changes how the game plays. Filler roles, unused objects, objects not on the table or objects marked doNotUse lower the score.
- twists: each twist changes a base rule for a round in a real way, does not repeat a rule, does not hand one player the win, and can still be settled by a photo taken at the moment it matters.
- fun: a real decision or risk each turn, tension, and a reason to play again.

For each criterion give one reason under 25 words that names the specific rule or object. Then name the single biggest problem in one sentence, or say "None" if there is none.`;

const gradeSchema = {
  type: "object",
  additionalProperties: false,
  required: ["scores", "reasons", "biggestProblem"],
  properties: {
    scores: {
      type: "object",
      additionalProperties: false,
      required: CRITERIA.map((criterion) => criterion.key),
      properties: Object.fromEntries(CRITERIA.map((criterion) => [criterion.key, { type: "integer" }])),
    },
    reasons: {
      type: "object",
      additionalProperties: false,
      required: CRITERIA.map((criterion) => criterion.key),
      properties: Object.fromEntries(CRITERIA.map((criterion) => [criterion.key, { type: "string" }])),
    },
    biggestProblem: { type: "string" },
  },
};

function flag(name: string) {
  const index = process.argv.indexOf(`--${name}`);
  if (index !== -1) return process.argv[index + 1];
  const inline = process.argv.find((arg) => arg.startsWith(`--${name}=`));
  return inline?.slice(name.length + 3);
}

function numberFlag(name: string, fallback: number) {
  const raw = flag(name);
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) throw new Error(`--${name} needs a positive number, got "${raw}"`);
  return value;
}

function rejectsReasoning(error: unknown) {
  return error instanceof OpenAI.BadRequestError && /reasoning|effort/i.test(error.message);
}

async function call<T>(model: string, instructions: string, input: string, name: string, schema: Record<string, unknown>, effort: Effort, signal?: AbortSignal): Promise<Call<T>> {
  const base = {
    model,
    instructions,
    input: [{ role: "user" as const, content: [{ type: "input_text" as const, text: input }] }],
    text: { format: { type: "json_schema" as const, name, schema, strict: true } },
    store: false,
  };
  const started = performance.now();
  let response;
  try {
    response = await openai().responses.create({ ...base, reasoning: { effort } }, { signal });
  } catch (error) {
    if (!rejectsReasoning(error)) throw error;
    response = await openai().responses.create(base, { signal });
  }
  const usage = response.usage;
  return {
    data: JSON.parse(response.output_text) as T,
    ms: performance.now() - started,
    usage: {
      input: usage?.input_tokens ?? 0,
      output: usage?.output_tokens ?? 0,
      reasoning: usage?.output_tokens_details?.reasoning_tokens ?? 0,
      cached: usage?.input_tokens_details?.cached_tokens ?? 0,
    },
  };
}

function addUsage(...parts: Usage[]): Usage {
  return parts.reduce(
    (total, part) => ({
      input: total.input + part.input,
      output: total.output + part.output,
      reasoning: total.reasoning + part.reasoning,
      cached: total.cached + part.cached,
    }),
    { input: 0, output: 0, reasoning: 0, cached: 0 },
  );
}

type Efforts = { pitch: Effort; generate: Effort };

const APP_EFFORTS: Efforts = { pitch: "low", generate: "low" };

function parseEfforts(raw: string | undefined): Efforts {
  if (raw === undefined || raw === "app") return APP_EFFORTS;
  if (raw === "low" || raw === "medium" || raw === "high") return { pitch: raw, generate: raw };
  throw new Error(`--effort must be low, medium, high or app, got "${raw}"`);
}

function printTimings(results: (Result | Failure)[], efforts: Efforts) {
  const passed = results.filter((result): result is Result => result.ok);
  if (!passed.length) return null;
  const seconds = (pick: (result: Result) => number) => {
    const values = passed.map(pick).map((ms) => ms / 1000);
    return { average: average(values), min: Math.min(...values), max: Math.max(...values) };
  };
  const timings = {
    pitch: seconds((result) => result.timings.pitchMs),
    generate: seconds((result) => result.timings.generateMs),
    playtest: seconds((result) => result.timings.playtestMs),
    game: seconds((result) => result.timings.generateMs + result.timings.playtestMs),
    grade: seconds((result) => result.timings.gradeMs),
  };
  const statuses = tally(passed.flatMap((result) => (result.playtest ? [result.playtest.status] : [])));
  const line = (name: string, effort: string, time: { average: number; min: number; max: number }) =>
    console.log(`  ${name.padEnd(9)} ${effort.padEnd(7)} avg ${time.average.toFixed(1)}s  (min ${time.min.toFixed(1)}s, max ${time.max.toFixed(1)}s)`);
  console.log("\nSeconds per call:");
  line("pitch", efforts.pitch, timings.pitch);
  line("generate", efforts.generate, timings.generate);
  if (Object.keys(statuses).length) {
    line("playtest", efforts.generate, timings.playtest);
    line("game", "total", timings.game);
    console.log(`  Playtest: ${describeTally(statuses)} (app budget ${GENERATE_BUDGET_MS / 1000}s for generate + playtest)`);
  }
  line("grade", "low", timings.grade);
  return timings;
}

function clampScore(value: number) {
  return Math.min(10, Math.max(1, Math.round(value)));
}

function average(values: number[]) {
  return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
}

type Playtest = { status: "used" | "skipped" | "timed out" | "failed"; game: Game | null; ms: number; usage: Usage; error?: string };

const NO_USAGE: Usage = { input: 0, output: 0, reasoning: 0, cached: 0 };

async function runPlaytest(model: string, request: GameRequest, draft: Game, effort: Effort, generateMs: number): Promise<Playtest> {
  const left = Math.floor(GENERATE_BUDGET_MS - generateMs);
  if (left < MIN_PLAYTEST_MS) return { status: "skipped", game: null, ms: 0, usage: NO_USAGE };
  const started = performance.now();
  try {
    const result = await call<Game>(model, PLAYTEST_PROMPT, playtestInput(request, draft), "table_game", gameSchema, effort, AbortSignal.timeout(left));
    return { status: "used", game: result.data, ms: result.ms, usage: result.usage };
  } catch (error) {
    const ms = performance.now() - started;
    const timedOut = error instanceof Error && /abort|timeout/i.test(`${error.name} ${error.message}`);
    return { status: timedOut ? "timed out" : "failed", game: null, ms, usage: NO_USAGE, error: describeError(error).message };
  }
}

async function runTable(table: Table, gameModel: string, gradeModel: string, efforts: Efforts, withPlaytest: boolean) {
  const request: GameRequest = { objects: table.objects, players: table.players, minutes: table.minutes, mood: table.mood, avoid: [] };
  const pitch = await call<{ pitches: ScoredPitch[] }>(gameModel, PITCH_PROMPT, pitchInput(request), "game_pitches", pitchSchema, efforts.pitch);
  const allPitches = pitch.data.pitches;
  const pitches = bestPitches(allPitches);
  const best = pitches[0];
  if (!best) throw new Error("The pitch call returned no ideas");
  const pick = plainPitch(best);
  const generate = await call<Game>(gameModel, GAME_PROMPT, gameInput({ ...request, pitch: pick }), "table_game", gameSchema, efforts.generate);
  const playtest = withPlaytest ? await runPlaytest(gameModel, request, generate.data, efforts.generate, generate.ms) : null;
  const final = playtest ? checkedGame(generate.data, playtest.game) : generate.data;
  const gradeInput = JSON.stringify({
    tableObjects: table.objects.filter((object) => object.safe).map((object) => `${object.count} x ${object.name}`),
    doNotUse: table.objects.filter((object) => !object.safe).map((object) => object.name),
    players: table.players,
    mood: table.mood,
    game: final,
  });
  const grade = await call<Grade>(gradeModel, GRADE_PROMPT, gradeInput, "game_grade", gradeSchema, "low");
  const scores = Object.fromEntries(CRITERIA.map((criterion) => [criterion.key, clampScore(grade.data.scores[criterion.key])])) as Record<
    CriterionKey,
    number
  >;
  return {
    allPitches,
    pitches,
    pick,
    draft: playtest ? generate.data : undefined,
    game: final,
    playtest: playtest ? { status: playtest.status, error: playtest.error } : null,
    grade: { ...grade.data, scores, overall: average(Object.values(scores)) },
    timings: { pitchMs: pitch.ms, generateMs: generate.ms, playtestMs: playtest?.ms ?? 0, gradeMs: grade.ms },
    usage: { pitch: pitch.usage, generate: generate.usage, playtest: playtest?.usage ?? NO_USAGE, grade: grade.usage },
  };
}

type Result = { table: Table; ok: true; ms: number } & Awaited<ReturnType<typeof runTable>>;
type Failure = { table: Table; ok: false; ms: number; error: string };

async function runAll(tables: Table[], parallel: number, gameModel: string, gradeModel: string, efforts: Efforts, withPlaytest: boolean) {
  const results: (Result | Failure)[] = new Array(tables.length);
  let next = 0;
  async function worker() {
    while (next < tables.length) {
      const index = next++;
      const table = tables[index];
      const started = performance.now();
      process.stdout.write(`  [${index + 1}/${tables.length}] ${table.id} …\n`);
      try {
        const result = await runTable(table, gameModel, gradeModel, efforts, withPlaytest);
        results[index] = { table, ok: true, ms: performance.now() - started, ...result };
        process.stdout.write(`  [${index + 1}/${tables.length}] ${table.id} done: ${result.game.name} (${result.grade.overall.toFixed(1)})\n`);
      } catch (error) {
        const message = describeError(error).message;
        results[index] = { table, ok: false, ms: performance.now() - started, error: message };
        process.stdout.write(`  [${index + 1}/${tables.length}] ${table.id} failed: ${message}\n`);
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(parallel, tables.length) }, worker));
  return results;
}

function cell(text: string | number, width: number, right = false) {
  const value = String(text);
  const fitted = value.length > width ? `${value.slice(0, width - 1)}…` : value;
  return right ? fitted.padStart(width) : fitted.padEnd(width);
}

function printTable(results: (Result | Failure)[]) {
  const head = [
    cell("#", 2, true),
    cell("Table", 20),
    cell("Pl", 2, true),
    cell("Mood", 11),
    cell("Game", 20),
    cell("Mechanic", 18),
    cell("Pitched", 18),
    ...CRITERIA.map((criterion) => cell(criterion.short, 6, true)),
    cell("Avg", 5, true),
    cell("Time", 6, true),
  ].join(" ");
  console.log(`\n${head}\n${"-".repeat(head.length)}`);
  results.forEach((result, index) => {
    const start = [cell(index + 1, 2, true), cell(result.table.id, 20), cell(result.table.players.length, 2, true), cell(result.table.mood, 11)];
    const time = cell(`${(result.ms / 1000).toFixed(0)}s`, 6, true);
    if (!result.ok) {
      console.log([...start, cell(`FAILED: ${result.error}`, 20 + 18 + 18 + CRITERIA.length * 7 + 5 + 3), time].join(" "));
      return;
    }
    console.log(
      [
        ...start,
        cell(result.game.name, 20),
        cell(result.game.mechanic, 18),
        cell(result.pitches.map((pitch) => SHORT_MECHANIC[pitch.mechanic] ?? pitch.mechanic).join("/"), 18),
        ...CRITERIA.map((criterion) => cell(result.grade.scores[criterion.key], 6, true)),
        cell(result.grade.overall.toFixed(1), 5, true),
        time,
      ].join(" "),
    );
  });
  const passed = results.filter((result): result is Result => result.ok);
  const averages = Object.fromEntries(
    CRITERIA.map((criterion) => [criterion.key, average(passed.map((result) => result.grade.scores[criterion.key]))]),
  ) as Record<CriterionKey, number>;
  const overall = average(passed.map((result) => result.grade.overall));
  console.log("-".repeat(head.length));
  console.log(
    [
      cell("", 2),
      cell(`Average (${passed.length} graded)`, 20 + 2 + 11 + 20 + 18 + 18 + 5),
      ...CRITERIA.map((criterion) => cell(passed.length ? averages[criterion.key].toFixed(1) : "-", 6, true)),
      cell(passed.length ? overall.toFixed(1) : "-", 5, true),
    ].join(" "),
  );
  console.log(`\n${CRITERIA.map((criterion) => `${criterion.short} = ${criterion.label}`).join(" · ")}`);
  const mechanics = tally(passed.map((result) => result.game.mechanic));
  const pitched = tally(passed.flatMap((result) => result.pitches.map((pitch) => pitch.mechanic)));
  const distinctPitchSets = passed.filter((result) => new Set(result.pitches.map((pitch) => pitch.mechanic)).size === 3).length;
  console.log(`\nChosen mechanics: ${Object.keys(mechanics).length} different across ${passed.length} games (${describeTally(mechanics)})`);
  console.log(`Pitched mechanics: ${Object.keys(pitched).length} different across all ideas (${describeTally(pitched)})`);
  console.log(`Tables whose 3 ideas all used different mechanics: ${distinctPitchSets} of ${passed.length}`);
  const problems = passed.filter((result) => result.grade.biggestProblem && !/^none\.?$/i.test(result.grade.biggestProblem.trim()));
  if (problems.length) {
    console.log("\nBiggest problem per game:");
    for (const result of problems) console.log(`  ${result.table.id}: ${result.grade.biggestProblem}`);
  }
  return {
    averages,
    overall,
    graded: passed.length,
    failed: results.length - passed.length,
    mechanics: { chosen: mechanics, chosenDistinct: Object.keys(mechanics).length, pitched, pitchedDistinct: Object.keys(pitched).length, distinctPitchSets },
  };
}

function tally(values: string[]) {
  const counts: Record<string, number> = {};
  for (const value of values) counts[value] = (counts[value] ?? 0) + 1;
  return counts;
}

function describeTally(counts: Record<string, number>) {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => `${name} ${count}`)
    .join(", ");
}

function resultPath(dir: string) {
  const now = new Date();
  const pad = (value: number) => String(value).padStart(2, "0");
  const stamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  let path = join(dir, `${stamp}.json`);
  for (let run = 2; existsSync(path); run++) path = join(dir, `${stamp}-${run}.json`);
  return path;
}

type Saved = {
  label?: string;
  settings?: { efforts?: Efforts };
  timings?: Partial<Record<"pitch" | "generate" | "playtest" | "game" | "grade", { average: number }>> | null;
  summary: { averages: Record<CriterionKey, number>; overall: number; graded: number; mechanics?: { chosenDistinct: number } };
};

function compare(files: string[]) {
  const runs = files.map((file) => ({ file, data: JSON.parse(readFileSync(file, "utf8")) as Saved }));
  const names = runs.map((run) => run.data.label || basename(run.file, ".json"));
  const width = Math.max(12, ...names.map((name) => name.length));
  const row = (label: string, values: string[]) => console.log([cell(label, 30), ...values.map((value) => cell(value, width, true))].join(" "));
  row("", names);
  console.log("-".repeat(30 + (width + 1) * runs.length));
  for (const criterion of CRITERIA) row(criterion.label, runs.map((run) => run.data.summary.averages[criterion.key].toFixed(1)));
  console.log("-".repeat(30 + (width + 1) * runs.length));
  row("Overall", runs.map((run) => run.data.summary.overall.toFixed(1)));
  row("Games graded", runs.map((run) => String(run.data.summary.graded)));
  row("Different mechanics chosen", runs.map((run) => String(run.data.summary.mechanics?.chosenDistinct ?? "-")));
  row("Effort (pitch/generate)", runs.map((run) => (run.data.settings?.efforts ? `${run.data.settings.efforts.pitch}/${run.data.settings.efforts.generate}` : "-")));
  for (const step of ["pitch", "generate", "playtest", "game", "grade"] as const) {
    row(`Avg seconds: ${step}`, runs.map((run) => (run.data.timings?.[step] ? `${run.data.timings[step].average.toFixed(1)}s` : "-")));
  }
}

async function main() {
  if (process.argv.includes("--help")) {
    console.log("npm run eval -- [--tables N] [--parallel N] [--effort low|medium|high|app] [--no-playtest] [--label NAME] [--price-in USD] [--price-out USD]");
    console.log("--effort sets reasoning effort for pitch and generate. Default app: pitch low, generate low. The grader always uses low.");
    console.log("npm run eval -- --compare eval-results/a.json eval-results/b.json   prints saved runs side by side");
    console.log("Prices are USD per 1M tokens; EVAL_PRICE_IN and EVAL_PRICE_OUT work too. TM_GRADE_MODEL picks the grader.");
    return;
  }
  const compareAt = process.argv.indexOf("--compare");
  if (compareAt !== -1) {
    compare(process.argv.slice(compareAt + 1).filter((arg) => !arg.startsWith("--")));
    return;
  }
  if (process.env.TM_DEMO === "1") throw new Error("TM_DEMO=1 is set. The eval needs live OpenAI calls, so unset TM_DEMO.");
  const problem = configProblem();
  if (problem) throw new Error(problem);

  const count = Math.min(TABLES.length, Math.floor(numberFlag("tables", TABLES.length)));
  const parallel = Math.floor(numberFlag("parallel", 3));
  const priceIn = flag("price-in") ?? process.env.EVAL_PRICE_IN;
  const priceOut = flag("price-out") ?? process.env.EVAL_PRICE_OUT;
  const gameModel = models().game;
  const gradeModel = process.env.TM_GRADE_MODEL || gameModel;
  const tables = TABLES.slice(0, count);
  const efforts = parseEfforts(flag("effort"));
  const withPlaytest = !process.argv.includes("--no-playtest");

  console.log(`Rulette eval: ${tables.length} table${tables.length === 1 ? "" : "s"}, game model ${gameModel} (pitch ${efforts.pitch}, generate ${efforts.generate}, playtest ${withPlaytest ? efforts.generate : "off"}), grader ${gradeModel}, ${parallel} at a time\n`);
  const started = performance.now();
  const results = await runAll(tables, parallel, gameModel, gradeModel, efforts, withPlaytest);
  const totalMs = performance.now() - started;
  const summary = printTable(results);
  const timings = printTimings(results, efforts);

  const usage = addUsage(...results.flatMap((result) => (result.ok ? [result.usage.pitch, result.usage.generate, result.usage.playtest, result.usage.grade] : [])));
  const prices = priceIn && priceOut ? { input: Number(priceIn), output: Number(priceOut) } : null;
  const cost = prices && Number.isFinite(prices.input) && Number.isFinite(prices.output) ? (usage.input * prices.input + usage.output * prices.output) / 1_000_000 : null;

  console.log(`\nTotal time: ${(totalMs / 1000).toFixed(1)}s`);
  console.log(`Tokens: ${usage.input.toLocaleString()} in (${usage.cached.toLocaleString()} cached), ${usage.output.toLocaleString()} out (${usage.reasoning.toLocaleString()} reasoning)`);
  console.log(
    cost === null
      ? "Estimated cost: pass --price-in and --price-out (USD per 1M tokens for your model) to estimate it."
      : `Estimated cost: $${cost.toFixed(4)} at $${prices?.input}/1M in and $${prices?.output}/1M out (cached input counted at full price)`,
  );

  const dir = join(process.cwd(), "eval-results");
  mkdirSync(dir, { recursive: true });
  const path = resultPath(dir);
  writeFileSync(
    path,
    `${JSON.stringify(
      {
        label: flag("label") ?? null,
        date: new Date().toISOString(),
        models: { game: gameModel, grader: gradeModel },
        settings: { tables: tables.length, parallel, efforts, playtest: withPlaytest },
        timings,
        totalMs,
        usage,
        prices,
        estimatedCostUsd: cost,
        summary,
        results,
      },
      null,
      2,
    )}\n`,
  );
  console.log(`Saved ${path}`);
  if (summary.failed) process.exitCode = 1;
}

main().catch((error) => {
  console.error(`Eval failed: ${describeError(error).message}`);
  process.exit(1);
});
