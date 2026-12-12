import { connection } from "next/server";
import { isDemo } from "@/lib/ai";

export async function GET() {
  await connection();
  return Response.json({ mode: isDemo() ? "demo" : "live" });
}
