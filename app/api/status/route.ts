import { connection } from "next/server";
import { checkOpenAI, isDemo } from "@/lib/ai";

export async function GET() {
  await connection();
  if (isDemo()) return Response.json({ mode: "demo", provider: "demo", problem: null });
  const problem = await checkOpenAI();
  return Response.json({ mode: "live", provider: "openai", problem });
}
