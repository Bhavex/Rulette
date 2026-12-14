"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CoinSwitch({ side }: { side: "table" | "deck" }) {
  const router = useRouter();
  const [flipping, setFlipping] = useState(false);
  const target = side === "table" ? "/deck" : "/";
  const otherLabel = side === "table" ? "Deck" : "Table";

  function flip() {
    if (flipping) return;
    setFlipping(true);
    router.prefetch(target);
    window.setTimeout(() => router.push(target), 650);
  }

  const face =
    side === "table"
      ? "bg-gold text-felt-deep ring-felt-deep/30"
      : "bg-brass text-velvet-deep ring-velvet-deep/30";

  return (
    <button
      type="button"
      onClick={flip}
      aria-label={`Flip to the ${otherLabel} side`}
      className="flex min-h-11 items-center gap-2 rounded-full border-2 border-white/20 py-1 pl-1 pr-3 text-sm font-bold active:bg-white/10"
    >
      <span style={{ perspective: 400 }}>
        <span
          className={`coin grid h-9 w-9 place-items-center rounded-full font-display text-base font-extrabold ring-2 ring-inset ${face} ${flipping ? "coin-flipping" : ""}`}
        >
          {side === "table" ? "R" : "♠"}
        </span>
      </span>
      <span className="leading-tight">
        <span className="block text-[10px] uppercase tracking-[0.18em] opacity-60">Flip to</span>
        <span className="block">{otherLabel}</span>
      </span>
    </button>
  );
}
