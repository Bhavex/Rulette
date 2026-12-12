import { connection } from "next/server";
import { provider } from "@/lib/ai";

export async function GET() {
  await connection();
  return Response.json({ mode: provider() === "demo" ? "demo" : "live", provider: provider() });
}
