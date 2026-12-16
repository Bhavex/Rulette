import { AUDIO_MAX, BadRequest, audioFile, rateLimited, tooMany } from "@/lib/guard";
import { errorResponse, isDemo, models, openai, wait } from "@/lib/ai";
import { DEMO_QUESTION } from "@/lib/sampleGames";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    if (rateLimited(request, "transcribe")) return tooMany();
    if (Number(request.headers.get("content-length") ?? 0) > AUDIO_MAX + 100_000) return errorResponse(new BadRequest("That recording is too long. Keep questions under a minute."), 400);
    const form = await request.formData();
    const audio = audioFile(form.get("audio"));
    if (isDemo()) {
      await wait(600);
      return Response.json({ text: DEMO_QUESTION, mode: "demo" });
    }
    const result = await openai().audio.transcriptions.create({
      file: audio,
      model: models().transcribe,
      prompt: "A player asks a referee a question about a table game.",
    });
    return Response.json({ text: result.text.trim(), mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
