import { errorResponse, groq, isDemo, models, openai, provider, wait } from "@/lib/ai";
import { DEMO_QUESTION } from "@/lib/sampleGames";

export const maxDuration = 30;

export async function POST(request: Request) {
  try {
    const form = await request.formData();
    const audio = form.get("audio");
    if (!(audio instanceof File) || audio.size === 0) return errorResponse(new Error("No audio received"), 400);
    if (isDemo()) {
      await wait(600);
      return Response.json({ text: DEMO_QUESTION, mode: "demo" });
    }
    const client = provider() === "groq" ? groq() : openai();
    const result = await client.audio.transcriptions.create({
      file: audio,
      model: models().transcribe,
      prompt: "A player asks a referee a question about a table game.",
    });
    return Response.json({ text: result.text.trim(), mode: "live" });
  } catch (error) {
    return errorResponse(error);
  }
}
