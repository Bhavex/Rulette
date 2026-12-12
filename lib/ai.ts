import OpenAI from "openai";
import type { ResponseInputContent } from "openai/resources/responses/responses";
import type { ChatCompletionContentPart } from "openai/resources/chat/completions";

export type Provider = "openai" | "groq" | "demo";

export type Part =
  | { type: "text"; text: string }
  | { type: "image"; url: string; detail?: "low" | "high" | "auto" };

export function provider(): Provider {
  if (process.env.TM_DEMO === "1") return "demo";
  const chosen = process.env.TM_PROVIDER;
  const hasOpenai = Boolean(process.env.OPENAI_API_KEY);
  const hasGroq = Boolean(process.env.GROQ_API_KEY);
  if (chosen === "groq") return hasGroq ? "groq" : "demo";
  if (chosen === "openai") return hasOpenai ? "openai" : "demo";
  if (hasOpenai) return "openai";
  if (hasGroq) return "groq";
  return "demo";
}

export function isDemo() {
  return provider() === "demo";
}

export function models() {
  const groq = provider() === "groq";
  const text = groq ? "qwen/qwen3.8-27b" : "gpt-6.1-terra";
  return {
    vision: process.env.TM_VISION_MODEL ?? text,
    game: process.env.TM_GAME_MODEL ?? text,
    referee: process.env.TM_REFEREE_MODEL ?? text,
    transcribe: process.env.TM_TRANSCRIBE_MODEL ?? (groq ? "whisper-large-v3-turbo" : "gpt-transcribe"),
    speech: process.env.TM_SPEECH_MODEL ?? "gpt-4o-mini-tts",
    voice: process.env.TM_VOICE ?? "marin",
  };
}

let openaiClient: OpenAI | null = null;
let groqClient: OpenAI | null = null;

export function openai() {
  if (!openaiClient) openaiClient = new OpenAI();
  return openaiClient;
}

export function groq() {
  if (!groqClient) {
    groqClient = new OpenAI({ apiKey: process.env.GROQ_API_KEY, baseURL: process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1" });
  }
  return groqClient;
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

function toChatContent(parts: Part[]): ChatCompletionContentPart[] {
  return parts.map((part): ChatCompletionContentPart =>
    part.type === "text"
      ? { type: "text", text: part.text }
      : { type: "image_url", image_url: { url: part.url } },
  );
}

function stripThinking(text: string) {
  return text.replace(/<think>[\s\S]*?<\/think>/g, "").trim();
}

type Request = {
  model: string;
  instructions: string;
  content: Part[];
  name: string;
  schema: Record<string, unknown>;
};

export async function structured<T>(options: Request): Promise<T> {
  if (provider() === "groq") {
    const response = await groq().chat.completions.create({
      model: options.model,
      messages: [
        { role: "system", content: options.instructions },
        { role: "user", content: toChatContent(options.content) },
      ],
      response_format: { type: "json_schema", json_schema: { name: options.name, schema: options.schema, strict: true } },
    });
    return JSON.parse(stripThinking(response.choices[0]?.message?.content ?? "")) as T;
  }
  const response = await openai().responses.create({
    model: options.model,
    instructions: options.instructions,
    input: [{ role: "user", content: toResponseContent(options.content) }],
    text: { format: { type: "json_schema", name: options.name, schema: options.schema, strict: true } },
  });
  return JSON.parse(response.output_text) as T;
}

export async function* streamStructured(options: Request): AsyncGenerator<string> {
  if (provider() === "groq") {
    const stream = await groq().chat.completions.create({
      model: options.model,
      messages: [
        { role: "system", content: options.instructions },
        { role: "user", content: toChatContent(options.content) },
      ],
      response_format: { type: "json_schema", json_schema: { name: options.name, schema: options.schema, strict: true } },
      stream: true,
    });
    let buffer = "";
    let started = false;
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content ?? "";
      if (!delta) continue;
      if (started) {
        yield delta;
        continue;
      }
      buffer += delta;
      if (buffer.includes("</think>")) buffer = buffer.slice(buffer.indexOf("</think>") + 8);
      else if (buffer.includes("<think>")) continue;
      const open = buffer.indexOf("{");
      if (open !== -1) {
        started = true;
        yield buffer.slice(open);
        buffer = "";
      }
    }
    return;
  }
  const stream = await openai().responses.create({
    model: options.model,
    instructions: options.instructions,
    input: [{ role: "user", content: toResponseContent(options.content) }],
    text: { format: { type: "json_schema", name: options.name, schema: options.schema, strict: true } },
    stream: true,
  });
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") yield event.delta;
    if (event.type === "error") throw new Error(event.message);
  }
}

export function errorResponse(error: unknown, status = 500) {
  const message = error instanceof Error ? error.message : "Something went wrong";
  console.error("[rulette]", message);
  return Response.json({ error: message }, { status });
}

export function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
