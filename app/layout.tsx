import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/fraunces";
import "@fontsource-variable/fraunces/wght-italic.css";
import "@fontsource/space-mono/400.css";
import "@fontsource/space-mono/700.css";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { AppChrome } from "@/components/AppChrome";
import { FlipLayer } from "@/components/FlipLayer";

const DESCRIPTION = "Party games from whatever's in your pockets. Snap your table and Rulette invents a new game, then Rulo referees it. Got cards instead? The Deck side has 16 classics that work offline.";

export const metadata: Metadata = {
  metadataBase: new URL("https://rulette-steel.vercel.app"),
  title: "Rulette · Party games from your pockets",
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: "Rulette",
    title: "Rulette · Party games from your pockets",
    description: DESCRIPTION,
    url: "/",
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: "Rulette · Party games from your pockets", description: DESCRIPTION },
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
        <a
          href="#main"
          className="sr-only z-[200] rounded-xl border-2 border-ink bg-sun px-4 py-3 font-bold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        {children}
        <AppChrome />
        <FlipLayer />
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
