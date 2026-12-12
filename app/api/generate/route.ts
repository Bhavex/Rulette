import { errorResponse, isDemo, models, openai, wait } from "@/lib/ai";
import { GAME_PROMPT, ROUNDS_BY_MINUTES, gameInput } from "@/lib/prompts";
import { SAMPLE_GAMES } from "@/lib/sampleGames";
import { gameSchema } from "@/lib/schemas";
import type { GameRequest } from "@/lib/types";

export const maxDuration = 60;

const encoder = new TextEncoder();

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as GameRequest;
    if (!body.objects?.length) return errorResponse(new Error("Add at least one object"), 400);
    if (!body.players?.length) return errorResponse(new Error("Add at least two players"), 400);
    return isDemo() ? demoStream(body) : liveStream(body);
  } catch (error) {
    return errorResponse(error);
  }
}

async function liveStream(body: GameRequest) {
  const stream = await openai().responses.create({
    model: models.game,
    instructions: GAME_PROMPT,
    input: [{ role: "user", content: [{ type: "input_text", text: gameInput(body) }] }],
    text: { format: { type: "json_schema", name: "table_game", schema: gameSchema, strict: true } },
    stream: true,
  });
  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") controller.enqueue(encoder.encode(event.delta));
          if (event.type === "error") throw new Error(event.message);
        }
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });
  return new Response(readable, { headers: textHeaders("live") });
}

function demoStream(body: GameRequest) {
  const used = new Set(body.avoid);
  const pick = SAMPLE_GAMES.find((game) => !used.has(game.name)) ?? SAMPLE_GAMES[0];
  const game = { ...pick, rounds: ROUNDS_BY_MINUTES[body.minutes] ?? pick.rounds };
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
  return { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Table-Master-Mode": mode };
}
