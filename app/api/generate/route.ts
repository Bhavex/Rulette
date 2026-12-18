import { describeError, errorResponse, isDemo, models, structured, textPart, wait } from "@/lib/ai";
import { GAME_PROMPT, PLAYTEST_PROMPT, ROUNDS_BY_MINUTES, gameInput, playtestInput } from "@/lib/prompts";
import { MIN_PLAYTEST_MS, checkedGame, playtestTimeLeft } from "@/lib/playtest";
import { TOO_FEW_OBJECTS, enoughObjects } from "@/lib/objects";
import { demoGame } from "@/lib/sampleGames";
import { gameSchema } from "@/lib/schemas";
import { gameRequest, rateLimited, readJson, tooMany } from "@/lib/guard";
import type { Game, GameRequest } from "@/lib/types";

export const maxDuration = 90;

const encoder = new TextEncoder();

export async function POST(request: Request) {
  try {
    if (rateLimited(request, "generate")) return tooMany();
    const body = gameRequest(await readJson(request, 64_000));
    if (!enoughObjects(body.objects ?? [])) return errorResponse(new Error(TOO_FEW_OBJECTS), 400);
    if (!body.players?.length) return errorResponse(new Error("Add at least two players"), 400);
    const startedAt = Date.now();
    return isDemo() ? demoStream(body) : await liveGame(body, startedAt);
  } catch (error) {
    return errorResponse(error);
  }
}

async function liveGame(body: GameRequest, startedAt: number) {
  const draft = await structured<Game>({
    model: models().game,
    instructions: GAME_PROMPT,
    content: [textPart(gameInput(body))],
    name: "table_game",
    schema: gameSchema,
    effort: "low",
  });
  const game = checkedGame(draft, await playtest(body, draft, startedAt));
  return textStream(JSON.stringify(game), "live", 0, 48, 12);
}

async function playtest(body: GameRequest, draft: Game, startedAt: number) {
  const left = playtestTimeLeft(startedAt);
  if (left < MIN_PLAYTEST_MS) return null;
  try {
    return await structured<Game>({
      model: models().game,
      instructions: PLAYTEST_PROMPT,
      content: [textPart(playtestInput(body, draft))],
      name: "table_game",
      schema: gameSchema,
      effort: "low",
      signal: AbortSignal.timeout(left),
    });
  } catch (error) {
    console.error("[rulette] playtest skipped:", describeError(error).message);
    return null;
  }
}

function demoStream(body: GameRequest) {
  const game = demoGame(body.pitch?.name, body.avoid ?? [], ROUNDS_BY_MINUTES[body.minutes] ?? 5, body.players ?? []);
  return textStream(JSON.stringify(game), "demo", 700, 24, 35);
}

function textStream(text: string, mode: "live" | "demo", delay: number, size: number, gap: number) {
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      if (delay) await wait(delay);
      for (let index = 0; index < text.length; index += size) {
        controller.enqueue(encoder.encode(text.slice(index, index + size)));
        await wait(gap);
      }
      controller.close();
    },
  });
  return new Response(readable, { headers: textHeaders(mode) });
}

function textHeaders(mode: "live" | "demo") {
  return { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Rulette-Mode": mode };
}
