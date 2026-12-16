"use client";

import { useEffect } from "react";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("[rulette]", error);
  }, [error]);
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#efe8da", color: "#1e1b18", fontFamily: "Georgia, serif", textAlign: "center", padding: 24 }}>
        <title>Something broke · Rulette</title>
        <div>
          <p style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase", color: "#d9361f" }}>Something broke</p>
          <h1 style={{ fontSize: 44, lineHeight: 0.95, margin: "16px 0 12px", fontWeight: 900 }}>Rulo dropped his whistle.</h1>
          <p style={{ fontSize: 16, opacity: 0.7, maxWidth: 300, margin: "0 auto 28px" }}>Rulette hit a problem. Your crew and history are safe on this phone.</p>
          <button
            type="button"
            onClick={() => retry()}
            style={{ minHeight: 56, width: 260, borderRadius: 16, border: "2px solid #1e1b18", boxShadow: "4px 4px 0 #1e1b18", background: "#d9361f", color: "#f8f3e8", fontSize: 18, fontWeight: 800, fontFamily: "inherit" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
