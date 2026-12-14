import { errorResponse, imagePart, isDemo, models, structured, textPart, wait } from "@/lib/ai";
import { REFEREE_PROMPT, refereeInput } from "@/lib/prompts";
import { STYLE_RULE } from "@/lib/referee";
import { demoRuling } from "@/lib/sampleGames";
import { rulingSchema } from "@/lib/schemas";
import type { RefereeRequest, Ruling } from "@/lib/types";

export const maxDuration = 60;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RefereeRequest;
    if (!body.game || !body.question?.trim()) return errorResponse(new Error("Ask the referee a question"), 400);
    if (isDemo()) {
      await wait(900);
      return Response.json({ ...demoRuling(body), mode: "demo" });
    }
    const content = [textPart(refereeInput(body))];
    if (body.photo) content.push(imagePart(body.photo, "high"));
    const ruling = await structured<Ruling>({
      model: models().referee,
      instructions: body.style && body.style in STYLE_RULE ? `${REFEREE_PROMPT}\n\n${STYLE_RULE[body.style]}` : REFEREE_PROMPT,
      content,
      name: "referee_ruling",
      schema: rulingSchema,
      quick: true,
    });
    return Response.json({ ...ruling, mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
