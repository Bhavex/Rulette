import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "./globals.css";
import { AppChrome } from "@/components/AppChrome";
import { FlipLayer } from "@/components/FlipLayer";

export const metadata: Metadata = {
  title: "Rulette",
  description: "Empty your pockets. Rulette invents the game, then referees it by watching the table.",
  applicationName: "Rulette",
  appleWebApp: { capable: true, title: "Rulette", statusBarStyle: "black-translucent" },
  icons: { icon: "/icon.svg", apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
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
        <AppChrome />
        <FlipLayer />
      </body>
    </html>
  );
}
