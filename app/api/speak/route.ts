import { errorResponse, isDemo, models, openai } from "@/lib/ai";
import { STYLE_VOICE, type RefereeStyle } from "@/lib/referee";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const { text, style } = (await request.json()) as { text?: string; style?: RefereeStyle };
    const tone = style && style in STYLE_VOICE ? STYLE_VOICE[style] : null;
    if (!text?.trim()) return errorResponse(new Error("Nothing to say"), 400);
    if (isDemo()) return new Response(null, { status: 204 });
    const audio = await openai().audio.speech.create({
      model: models().speech,
      voice: tone?.voice ?? models().voice,
      input: text.slice(0, 4000),
      instructions: tone?.instructions ?? "Speak like a warm, upbeat game-show referee. Clear, quick and friendly.",
      response_format: "mp3",
    });
    return new Response(audio.body, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" } });
  } catch (error) {
    return errorResponse(error);
  }
}
