import { errorResponse, isDemo, models, streamStructured, textPart, wait } from "@/lib/ai";
import { GAME_PROMPT, ROUNDS_BY_MINUTES, gameInput } from "@/lib/prompts";
import { TOO_FEW_OBJECTS, enoughObjects } from "@/lib/objects";
import { demoGame } from "@/lib/sampleGames";
import { gameSchema } from "@/lib/schemas";
import { gameRequest, rateLimited, readJson, tooMany } from "@/lib/guard";
import type { GameRequest } from "@/lib/types";

export const maxDuration = 60;

const encoder = new TextEncoder();

export async function POST(request: Request) {
  try {
    if (rateLimited(request, "generate")) return tooMany();
    const body = gameRequest(await readJson(request, 64_000));
    if (!enoughObjects(body.objects ?? [])) return errorResponse(new Error(TOO_FEW_OBJECTS), 400);
    if (!body.players?.length) return errorResponse(new Error("Add at least two players"), 400);
    return isDemo() ? demoStream(body) : await liveStream(body);
  } catch (error) {
    return errorResponse(error);
  }
}

async function liveStream(body: GameRequest) {
  const stream = streamStructured({
    model: models().game,
    instructions: GAME_PROMPT,
    content: [textPart(gameInput(body))],
    name: "table_game",
    schema: gameSchema,
    effort: "low",
  });
  const first = await stream.next();
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) controller.enqueue(encoder.encode(first.value));
        for await (const delta of stream) controller.enqueue(encoder.encode(delta));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
  return new Response(readable, { headers: textHeaders("live") });
}

function demoStream(body: GameRequest) {
  const game = demoGame(body.pitch?.name, body.avoid ?? [], ROUNDS_BY_MINUTES[body.minutes] ?? 5, body.players ?? []);
  const text = JSON.stringify(game);
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      await wait(700);
      for (let index = 0; index < text.length; index += 24) {
        controller.enqueue(encoder.encode(text.slice(index, index + 24)));
        await wait(35);
      }
      controller.close();
    },
  });
  return new Response(readable, { headers: textHeaders("demo") });
}

function textHeaders(mode: "live" | "demo") {
  return { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Rulette-Mode": mode };
}
