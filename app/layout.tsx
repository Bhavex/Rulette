import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "./globals.css";
import { AppChrome } from "@/components/AppChrome";
import { FlipLayer } from "@/components/FlipLayer";

export const metadata: Metadata = {
  title: "Rulette",
  description: "Empty your pockets. Rulette invents the game, then referees it by watching the table.",
  applicationName: "Rulette",
  appleWebApp: { capable: true, title: "Rulette", statusBarStyle: "default" },
  icons: { icon: "/icon.svg", apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#efe8da",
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
