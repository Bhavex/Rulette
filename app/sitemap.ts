import type { MetadataRoute } from "next";

const BASE = "https://rulette-steel.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/deck", "/privacy"].map((path) => ({ url: `${BASE}${path}`, changeFrequency: "weekly", priority: path ? 0.6 : 1 }));
}
