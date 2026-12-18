import { errorResponse, isDemo, models, structured, textPart, wait } from "@/lib/ai";
import { PITCH_PROMPT, pitchInput } from "@/lib/prompts";
import { TOO_FEW_OBJECTS, enoughObjects } from "@/lib/objects";
import { demoPitches } from "@/lib/sampleGames";
import { pitchSchema } from "@/lib/schemas";
import { bestPitches, plainPitch } from "@/lib/pitches";
import { pitchRequest, rateLimited, readJson, tooMany } from "@/lib/guard";
import type { ScoredPitch } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    if (rateLimited(request, "pitch")) return tooMany();
    const body = pitchRequest(await readJson(request, 64_000));
    if (!enoughObjects(body.objects ?? [])) return errorResponse(new Error(TOO_FEW_OBJECTS), 400);
    if (isDemo()) {
      await wait(700);
      return Response.json({ pitches: demoPitches(body.avoid ?? []), mode: "demo" });
    }
    const result = await structured<{ pitches: ScoredPitch[] }>({
      model: models().game,
      instructions: PITCH_PROMPT,
      content: [textPart(pitchInput(body))],
      name: "game_pitches",
      schema: pitchSchema,
      effort: "low",
    });
    return Response.json({ pitches: bestPitches(result.pitches).map(plainPitch), mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
