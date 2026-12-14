"use client";

import { useRef } from "react";
import { requestFlip } from "./FlipLayer";
import { Suit } from "./Icon";

export function CoinSwitch({ side }: { side: "table" | "deck" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const otherLabel = side === "table" ? "Deck" : "Table";
  const face =
    side === "table" ? "bg-gold text-felt-deep ring-felt-deep/30" : "bg-brass text-velvet-deep ring-velvet-deep/30";

  return (
    <button
      type="button"
      onClick={() => requestFlip(side === "table" ? "deck" : "table", ref.current?.getBoundingClientRect() ?? null)}
      aria-label={`Flip to the ${otherLabel} side`}
      className="flex min-h-11 items-center gap-2 rounded-full border-2 border-white/20 py-1 pl-1 pr-3 text-sm font-bold active:bg-white/10"
    >
      <span style={{ perspective: 400 }}>
        <span
          ref={ref}
          className={`coin coin-idle grid h-9 w-9 place-items-center rounded-full font-display text-base font-extrabold ring-2 ring-inset ${face}`}
        >
          {side === "table" ? "R" : <Suit suit="spade" size={16} />}
        </span>
      </span>
      <span className="leading-tight">
        <span className="block text-[10px] uppercase tracking-[0.18em] opacity-60">Flip to</span>
        <span className="block">{otherLabel}</span>
      </span>
    </button>
  );
}
