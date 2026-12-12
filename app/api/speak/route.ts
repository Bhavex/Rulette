import { errorResponse, models, openai, provider } from "@/lib/ai";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const { text } = (await request.json()) as { text?: string };
    if (!text?.trim()) return errorResponse(new Error("Nothing to say"), 400);
    if (provider() !== "openai") return new Response(null, { status: 204 });
    const audio = await openai().audio.speech.create({
      model: models().speech,
      voice: models().voice,
      input: text.slice(0, 4000),
      instructions: "Speak like a warm, upbeat game-show referee. Clear, quick and friendly.",
      response_format: "mp3",
    });
    return new Response(audio.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
