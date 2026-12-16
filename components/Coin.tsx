"use client";

import { useRef } from "react";
import { requestFlip } from "./FlipLayer";
import { Suit } from "./Icon";

export function CoinSwitch({ side }: { side: "table" | "deck" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const otherLabel = side === "table" ? "Deck" : "Table";
  const face =
    side === "table" ? "bg-riso text-paper border-ink" : "bg-cobalt text-paper border-ink";

  return (
    <button
      type="button"
      onClick={() => requestFlip(side === "table" ? "deck" : "table", ref.current?.getBoundingClientRect() ?? null)}
      aria-label={`Flip to the ${otherLabel} side`}
      className="flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper py-1 pl-1 pr-3 text-sm font-bold active:bg-sun"
    >
      <span style={{ perspective: 400 }}>
        <span
          ref={ref}
          className={`coin coin-idle grid h-9 w-9 place-items-center rounded-full font-display text-base font-extrabold border-2 ${face}`}
        >
          {side === "table" ? "R" : <Suit suit="spade" size={16} />}
        </span>
      </span>
      <span className="leading-tight">
        <span className="block text-[10px] font-mono uppercase tracking-[0.06em] opacity-70">Flip to</span>
        <span className="block">{otherLabel}</span>
      </span>
    </button>
  );
}
