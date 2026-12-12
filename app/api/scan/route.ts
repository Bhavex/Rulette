import { errorResponse, imagePart, isDemo, models, structured, textPart, wait } from "@/lib/ai";
import { DEMO_OBJECTS } from "@/lib/sampleGames";
import { SCAN_PROMPT, scanInput } from "@/lib/prompts";
import { scanSchema } from "@/lib/schemas";
import type { TableObject } from "@/lib/types";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const { photo } = (await request.json()) as { photo?: string };
    if (!photo?.startsWith("data:image/")) return errorResponse(new Error("Send a photo of the table"), 400);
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
    const objects = result.objects
      .filter((object) => object.name.trim() && object.count > 0)
      .map((object) => ({ ...object, count: Math.min(object.count, 20) }));
    return Response.json({ objects, mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
