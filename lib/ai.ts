import OpenAI from "openai";
import type { ResponseInputContent } from "openai/resources/responses/responses";

export const models = {
  vision: process.env.TM_VISION_MODEL ?? "gpt-6.1-terra",
  game: process.env.TM_GAME_MODEL ?? "gpt-6.1-terra",
  referee: process.env.TM_REFEREE_MODEL ?? "gpt-6.1-terra",
  transcribe: process.env.TM_TRANSCRIBE_MODEL ?? "gpt-transcribe",
  speech: process.env.TM_SPEECH_MODEL ?? "gpt-4o-mini-tts",
  voice: process.env.TM_VOICE ?? "marin",
};

export function isDemo() {
  return process.env.TM_DEMO === "1" || !process.env.OPENAI_API_KEY;
}

let client: OpenAI | null = null;

export function openai() {
  if (!client) client = new OpenAI();
  return client;
}

export function textPart(text: string): ResponseInputContent {
  return { type: "input_text", text };
}

export function imagePart(dataUrl: string, detail: "low" | "high" | "auto" = "auto"): ResponseInputContent {
  return { type: "input_image", image_url: dataUrl, detail };
}

export async function structured<T>(options: {
  model: string;
  instructions: string;
  content: ResponseInputContent[];
  name: string;
  schema: Record<string, unknown>;
}): Promise<T> {
  const response = await openai().responses.create({
    model: options.model,
    instructions: options.instructions,
    input: [{ role: "user", content: options.content }],
    text: { format: { type: "json_schema", name: options.name, schema: options.schema, strict: true } },
  });
  return JSON.parse(response.output_text) as T;
}

export function errorResponse(error: unknown, status = 500) {
  const message = error instanceof Error ? error.message : "Something went wrong";
  console.error("[table-master]", message);
  return Response.json({ error: message }, { status });
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
