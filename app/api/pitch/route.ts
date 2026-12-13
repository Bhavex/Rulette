import { errorResponse, isDemo, models, structured, textPart, wait } from "@/lib/ai";
import { PITCH_PROMPT, pitchInput } from "@/lib/prompts";
import { demoPitches } from "@/lib/sampleGames";
import { pitchSchema } from "@/lib/schemas";
import type { Pitch, PitchRequest } from "@/lib/types";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as PitchRequest;
    if (!body.objects?.some((object) => object.safe)) return errorResponse(new Error("Add at least one object"), 400);
    if (isDemo()) {
      await wait(700);
      return Response.json({ pitches: demoPitches(body.avoid ?? []), mode: "demo" });
    }
    const result = await structured<{ pitches: Pitch[] }>({
      model: models().game,
      instructions: PITCH_PROMPT,
      content: [textPart(pitchInput(body))],
      name: "game_pitches",
      schema: pitchSchema,
    });
    return Response.json({ pitches: result.pitches.slice(0, 3), mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
