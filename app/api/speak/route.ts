import { errorResponse, isDemo, models, openai } from "@/lib/ai";
import { rateLimited, readJson, speakRequest, tooMany } from "@/lib/guard";
import { STYLE_VOICE } from "@/lib/referee";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    if (rateLimited(request, "speak")) return tooMany();
    const { text, style } = speakRequest(await readJson(request, 8_000));
    const tone = style ? STYLE_VOICE[style] : null;
    if (isDemo()) return new Response(null, { status: 204 });
    const audio = await openai().audio.speech.create({
      model: models().speech,
      voice: tone?.voice ?? models().voice,
      input: text,
      instructions: tone?.instructions ?? "Speak like a warm, upbeat game-show referee. Clear, quick and friendly.",
      response_format: "mp3",
    });
    return new Response(audio.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
