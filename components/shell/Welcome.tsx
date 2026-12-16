"use client";

import { Rulo } from "../Rulo";

export function Welcome({ onPlay, onSkip }: { onPlay: () => void; onSkip: () => void }) {
  return (
    <div role="dialog" aria-modal="true" aria-label="Welcome to Rulette" className="felt fixed inset-0 z-[95] overflow-y-auto">
      <div className="mx-auto flex min-h-full max-w-md flex-col px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between border-b-2 border-ink pb-2.5 font-mono text-[11px] font-bold uppercase">
          <span>Party games · Table &amp; Deck</span>
          <span>Refereed by Rulo</span>
        </div>
        <h1 className="mt-3 font-display text-[clamp(64px,22vw,88px)] font-black leading-[0.9] tracking-[-0.04em]">
          Rulette<span className="text-riso">.</span>
        </h1>
        <div className="relative mt-4 min-h-[200px] flex-1 [max-height:320px]">
          <div className="halftone absolute inset-0 left-2 top-2 rounded-3xl bg-riso" />
          <div className="absolute inset-0 bottom-2 right-2 overflow-hidden rounded-3xl border-[3px] border-ink bg-paper">
            <div className="absolute left-[8%] top-1/2 aspect-square w-[38%] -translate-y-1/2">
              <div className="absolute inset-0 translate-x-2 translate-y-2 rounded-full bg-ink" />
              <div className="halftone absolute inset-0 grid place-items-center rounded-full border-4 border-ink bg-riso">
                <div className="grid h-[70%] w-[70%] place-items-center rounded-full border-[3px] border-ink bg-paper font-display text-[clamp(36px,11vw,56px)] font-black">
                  R
                </div>
              </div>
            </div>
            <div className="absolute bottom-1 right-[2%]">
              <Rulo mood="celebrating" style="dramatic" size={176} />
            </div>
            <div className="absolute left-4 top-4 -rotate-[4deg] border-2 border-ink bg-sun px-2 py-1.5 font-mono text-[11px] font-bold uppercase leading-snug">
              Hi, I&apos;m Rulo.
              <br />
              Your referee.
            </div>
          </div>
        </div>
        <p className="mt-6 font-display text-[32px] font-black leading-none tracking-tight">
          Party games from whatever&apos;s in your <span className="italic text-riso">pockets.</span>
        </p>
        <p className="mt-3 text-[15px] leading-snug text-ink/75">
          Snap your table and I&apos;ll invent the game. Got cards instead? I&apos;ve got 16 classics ready.
        </p>
        <button type="button" onClick={onPlay} className="print-button mt-6 min-h-14 rounded-2xl bg-riso font-display text-[22px] font-black text-paper">
          Let&apos;s play
        </button>
        <button type="button" onClick={onSkip} className="mt-3 min-h-11 font-mono text-xs font-bold uppercase underline underline-offset-4">
          I&apos;ve played before · skip the tour
        </button>
      </div>
    </div>
  );
}
