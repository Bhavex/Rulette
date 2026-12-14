import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "./globals.css";
import { FlipLayer } from "@/components/FlipLayer";

export const metadata: Metadata = {
  title: "Rulette",
  description: "Empty your pockets. Rulette invents the game, then referees it by watching the table.",
  applicationName: "Rulette",
};

export const viewport: Viewport = {
  themeColor: "#0d3a2b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">
        {children}
        <FlipLayer />
      </body>
    </html>
  );
}
