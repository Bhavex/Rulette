import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Table Master",
    short_name: "Table Master",
    description: "Empty your pockets. Table Master invents the game and referees it.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d3a2b",
    theme_color: "#0d3a2b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
