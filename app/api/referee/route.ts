import { errorResponse, imagePart, isDemo, models, structured, textPart, wait } from "@/lib/ai";
import { REFEREE_PROMPT, refereeInput } from "@/lib/prompts";
import { DEMO_RULINGS } from "@/lib/sampleGames";
import { rulingSchema } from "@/lib/schemas";
import type { RefereeRequest, Ruling } from "@/lib/types";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as RefereeRequest;
    if (!body.game || !body.question?.trim()) return errorResponse(new Error("Ask the referee a question"), 400);
    if (isDemo()) {
      await wait(900);
      const index = body.photo ? 3 : body.history.length % 3;
      const ruling: Ruling = {
        ruling: DEMO_RULINGS[index],
        confident: !body.photo,
        houseRule: index === 2 ? "A player who misses may go again once per round." : "",
      };
      return Response.json({ ...ruling, mode: "demo" });
    }
    const content = [textPart(refereeInput(body))];
    if (body.photo) content.push(imagePart(body.photo, "high"));
    const ruling = await structured<Ruling>({
      model: models().referee,
      instructions: REFEREE_PROMPT,
      content,
      name: "referee_ruling",
      schema: rulingSchema,
    });
    return Response.json({ ...ruling, mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
