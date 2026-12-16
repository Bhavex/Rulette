import { photo as checkPhoto, rateLimited, readJson, tooMany } from "@/lib/guard";
import { errorResponse, imagePart, isDemo, models, structured, textPart, wait } from "@/lib/ai";
import { cleanObjects } from "@/lib/objects";
import { DEMO_OBJECTS } from "@/lib/sampleGames";
import { SCAN_PROMPT, scanInput } from "@/lib/prompts";
import { scanSchema } from "@/lib/schemas";
import type { TableObject } from "@/lib/types";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    if (rateLimited(request, "scan")) return tooMany();
    const body = await readJson(request, 3_200_000);
    const photo = checkPhoto(body && typeof body === "object" ? (body as { photo?: unknown }).photo : null);
    if (isDemo()) {
      await wait(1200);
      return Response.json({ objects: DEMO_OBJECTS, mode: "demo" });
    }
    const result = await structured<{ objects: TableObject[] }>({
      model: models().vision,
      instructions: SCAN_PROMPT,
      content: [textPart(scanInput()), imagePart(photo, "high")],
      name: "table_objects",
      schema: scanSchema,
    });
    const objects = cleanObjects(result.objects.filter((object) => object.name.trim() && object.count > 0));
    return Response.json({ objects, mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
