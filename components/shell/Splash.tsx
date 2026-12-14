"use client";

import { isStandalone } from "@/lib/client/install";
import { createStore, useStore } from "@/lib/client/store";

const KEY = "rulette-splash";

const splash = createStore(() => {
  try {
    return isStandalone() && !window.sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}, false);

export function Splash() {
  const show = useStore(splash);
  if (!show) return null;
  return (
    <div
      aria-hidden
      className="splash-out pointer-events-none fixed inset-0 z-[110] grid place-items-center bg-felt"
      onAnimationEnd={(event) => {
        if (event.target !== event.currentTarget) return;
        try {
          window.sessionStorage.setItem(KEY, "1");
        } catch {}
        splash.set(false);
      }}
    >
      <div style={{ perspective: 800 }}>
        <img src="/icons/icon-512.png" alt="" className="splash-coin h-36 w-36 rounded-[32px]" />
      </div>
    </div>
  );
}
