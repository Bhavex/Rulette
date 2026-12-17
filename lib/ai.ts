import OpenAI from "openai";
import type { ResponseInputContent } from "openai/resources/responses/responses";
import DEFAULT_MODELS from "./models.json";
import { BadRequest } from "./guard";

export type Provider = "openai" | "demo";

export type Part =
  | { type: "text"; text: string }
  | { type: "image"; url: string; detail?: "low" | "high" | "auto" };

class ConfigError extends Error {}

export function provider(): Provider {
  return process.env.TM_DEMO === "1" ? "demo" : "openai";
}

export function isDemo() {
  return provider() === "demo";
}

export function configProblem() {
  if (isDemo()) return null;
  const chosen = process.env.TM_PROVIDER?.trim();
  if (chosen && chosen !== "openai") return `TM_PROVIDER is "${chosen}", but Rulette only supports openai. Set TM_PROVIDER=openai.`;
  if (!process.env.OPENAI_API_KEY?.trim()) return "OPENAI_API_KEY is not set on the server. Add it, or set TM_DEMO=1 for demo mode.";
  return null;
}

export function models() {
  return {
    vision: process.env.TM_VISION_MODEL || DEFAULT_MODELS.TM_VISION_MODEL,
    game: process.env.TM_GAME_MODEL || DEFAULT_MODELS.TM_GAME_MODEL,
    referee: process.env.TM_REFEREE_MODEL || DEFAULT_MODELS.TM_REFEREE_MODEL,
    transcribe: process.env.TM_TRANSCRIBE_MODEL || DEFAULT_MODELS.TM_TRANSCRIBE_MODEL,
    speech: process.env.TM_SPEECH_MODEL || DEFAULT_MODELS.TM_SPEECH_MODEL,
    voice: process.env.TM_VOICE || "marin",
  };
}

let openaiClient: OpenAI | null = null;

export function openai() {
  const problem = configProblem();
  if (problem) throw new ConfigError(problem);
  if (!openaiClient) openaiClient = new OpenAI();
  return openaiClient;
}

let verifiedAt = 0;

export async function checkOpenAI(): Promise<string | null> {
  const problem = configProblem();
  if (problem || isDemo()) return problem;
  if (Date.now() - verifiedAt < 10 * 60 * 1000) return null;
  try {
    await openai().models.list();
    verifiedAt = Date.now();
    return null;
  } catch (error) {
    return describeError(error).message;
  }
}

export function textPart(text: string): Part {
  return { type: "text", text };
}

export function imagePart(url: string, detail: "low" | "high" | "auto" = "auto"): Part {
  return { type: "image", url, detail };
}

function toResponseContent(parts: Part[]): ResponseInputContent[] {
  return parts.map((part): ResponseInputContent =>
    part.type === "text"
      ? { type: "input_text", text: part.text }
      : { type: "input_image", image_url: part.url, detail: part.detail ?? "auto" },
  );
}

export type Effort = "low" | "medium" | "high";

type Request = {
  model: string;
  instructions: string;
  content: Part[];
  name: string;
  schema: Record<string, unknown>;
  effort?: Effort;
};

function rejectsReasoning(error: unknown) {
  return error instanceof OpenAI.BadRequestError && /reasoning|effort/i.test(error.message);
}

export async function structured<T>(options: Request): Promise<T> {
  const base = {
    model: options.model,
    instructions: options.instructions,
    input: [{ role: "user" as const, content: toResponseContent(options.content) }],
    text: { format: { type: "json_schema" as const, name: options.name, schema: options.schema, strict: true } },
    store: false,
  };
  if (options.effort) {
    try {
      const response = await openai().responses.create({ ...base, reasoning: { effort: options.effort } });
      return JSON.parse(response.output_text) as T;
    } catch (error) {
      if (!rejectsReasoning(error)) throw error;
    }
  }
  const response = await openai().responses.create(base);
  return JSON.parse(response.output_text) as T;
}

async function openStream(options: Request) {
  const base = {
    model: options.model,
    instructions: options.instructions,
    input: [{ role: "user" as const, content: toResponseContent(options.content) }],
    text: { format: { type: "json_schema" as const, name: options.name, schema: options.schema, strict: true } },
    store: false,
    stream: true as const,
  };
  if (options.effort) {
    try {
      return await openai().responses.create({ ...base, reasoning: { effort: options.effort } });
    } catch (error) {
      if (!rejectsReasoning(error)) throw error;
    }
  }
  return openai().responses.create(base);
}

export async function* streamStructured(options: Request): AsyncGenerator<string> {
  const stream = await openStream(options);
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") yield event.delta;
    if (event.type === "error") throw new Error(event.message);
  }
}

export function describeError(error: unknown): { message: string; status: number } {
  if (error instanceof BadRequest) return { message: error.message, status: 400 };
  if (error instanceof ConfigError) return { message: error.message, status: 503 };
  if (error instanceof OpenAI.AuthenticationError)
    return { message: "OpenAI rejected the API key. Check OPENAI_API_KEY on the server.", status: 502 };
  if (error instanceof OpenAI.PermissionDeniedError)
    return { message: "This OpenAI key isn't allowed to use that model. Check the key's project permissions.", status: 502 };
  if (error instanceof OpenAI.NotFoundError)
    return { message: `OpenAI couldn't find that model for this key. Check the TM_*_MODEL settings (npm run models lists what the key can call). ${error.message}`, status: 502 };
  if (error instanceof OpenAI.RateLimitError)
    return {
      message: error.code === "insufficient_quota" ? "The OpenAI account is out of credit. Add billing credit and try again." : "OpenAI is rate limiting us. Wait a few seconds and try again.",
      status: 502,
    };
  if (error instanceof OpenAI.APIConnectionError) return { message: "Couldn't reach OpenAI. Check the internet connection and try again.", status: 502 };
  if (error instanceof OpenAI.APIError) return { message: `OpenAI error (${error.status ?? "no status"}): ${error.message}`, status: 502 };
  return { message: error instanceof Error ? error.message : "Something went wrong", status: 500 };
}

export function errorResponse(error: unknown, status?: number) {
  const described = describeError(error);
  console.error("[rulette]", described.message);
  return Response.json({ error: described.message }, { status: status ?? described.status });
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
