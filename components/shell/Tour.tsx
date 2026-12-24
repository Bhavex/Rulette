"use client";

import { useRef, useState, type ReactNode } from "react";
import { buzz } from "@/lib/client/haptics";
import { isStandalone } from "@/lib/client/install";
import { setSetting } from "@/lib/client/settings";
import { openInstall } from "@/lib/client/shell";
import { Suit } from "../Icon";
import { Rulo } from "../Rulo";

type Slide = { eyebrow: string; title: string; body: string; bg: string; accent: string; ink: string; serif?: boolean };

const SLIDES: Slide[] = [
  {
    eyebrow: "Snap",
    title: "Your table is the game board.",
    body: "Point the camera at whatever's lying around: coins, pens, a phone, a bottle cap. Rulette spots each piece and invents three games that use them. This side needs the internet.",
    bg: "#efe8da",
    accent: "#d9361f",
    ink: "#f8f3e8",
  },
  {
    eyebrow: "Flip",
    title: "No table stuff? Flip for cards.",
    body: "Tap the coin in the middle of the bar. The Deck side picks a card game for your crew, with every rule and a score keeper. Only the Deck side works without internet.",
    bg: "#e7e3db",
    accent: "#2c56d6",
    ink: "#f8f3e8",
    serif: true,
  },
  {
    eyebrow: "Settle it",
    title: "Arguing? Ask Rulo.",
    body: "Hold the mic and say what happened. Rulo, your referee, makes the call. You tap the score. Pick Strict, Dramatic or Chill in Settings.",
    bg: "#efe8da",
    accent: "#d9361f",
    ink: "#f8f3e8",
  },
];

function TableArt() {
  return (
    <div className="relative h-64 w-56">
      <div className="absolute inset-0 rounded-[34px] border-[5px] border-ink bg-paper shadow-[5px_5px_0_#d9361f]" />
      <span className="absolute left-7 top-12 h-11 w-11 rounded-full border-2 border-ink bg-sun" />
      <span className="absolute left-24 top-28 h-16 w-16 rounded-full border-2 border-ink bg-paper" />
      <span className="absolute left-9 top-48 h-2.5 w-32 -rotate-[10deg] rounded border-2 border-ink bg-cobalt" />
      {[
        { box: "left-4 top-9 h-[68px] w-[68px]", tag: "Coin", tagPos: "left-[76px] top-6", delay: 250 },
        { box: "left-[88px] top-[104px] h-[88px] w-[88px]", tag: "Steel cup", tagPos: "left-[136px] top-[92px]", delay: 650 },
        { box: "left-6 top-[176px] h-14 w-36", tag: "Pen", tagPos: "left-[120px] top-[222px]", delay: 1050 },
      ].map((item) => (
        <div key={item.tag}>
          <span className={`lock-on absolute rounded-xl border-[3px] border-dashed border-riso ${item.box}`} style={{ animationDelay: `${item.delay}ms` }} />
          <span
            className={`lock-on absolute whitespace-nowrap rounded-md border-2 border-ink bg-sun px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink ${item.tagPos}`}
            style={{ animationDelay: `${item.delay + 150}ms` }}
          >
            {item.tag}
          </span>
        </div>
      ))}
    </div>
  );
}

function CoinArt() {
  return (
    <div style={{ perspective: 800 }}>
      <div
        className="tour-coin grid h-44 w-44 place-items-center rounded-full border-4 border-ink bg-cobalt text-paper"
        style={{
          boxShadow: "6px 6px 0 #1e1b18",
          backgroundImage: "radial-gradient(rgba(30,27,24,0.22) 1.6px, transparent 2px)",
          backgroundSize: "9px 9px",
        }}
      >
        <Suit suit="spade" size={84} />
      </div>
    </div>
  );
}

function RefereeArt() {
  return (
    <div className="flex w-72 flex-col gap-3">
      <p className="type-in max-w-[230px] self-end rounded-[18px_18px_4px_18px] border-2 border-ink bg-paper px-4 py-3 text-[15px]" style={{ animationDelay: "200ms" }}>
        Aman knocked the tower with his elbow. Does that count?
      </p>
      <div className="type-in max-w-[250px] self-start rounded-[18px_18px_18px_4px] border-2 border-ink bg-sun px-4 py-3 text-ink shadow-[4px_4px_0_#d9361f]" style={{ animationDelay: "900ms" }}>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-ink">Rulo rules</p>
        <p className="mt-1 text-[15px] leading-snug">Elbows are part of the player. Tower falls, Aman pays: minus 2.</p>
      </div>
      <span className="type-in mt-2 self-center" style={{ animationDelay: "1500ms" }}>
        <Rulo mood="celebrating" style="dramatic" size={96} />
      </span>
    </div>
  );
}

const ART: (() => ReactNode)[] = [TableArt, CoinArt, RefereeArt];

export function Tour() {
  const [index, setIndex] = useState(0);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  const slide = SLIDES[index];
  const last = index === SLIDES.length - 1;

  function go(next: number) {
    if (next < 0) return;
    buzz("tap");
    if (next >= SLIDES.length) {
      setSetting("tourDone", true);
      if (!isStandalone()) openInstall();
      return;
    }
    setIndex(next);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to Rulette"
      className="fixed inset-0 z-[95] overflow-hidden text-ink transition-colors duration-500"
      style={{ backgroundColor: slide.bg }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(30,27,24,0.07)_1px,transparent_1.3px)] bg-[length:7px_7px]" />
      <div className="relative mx-auto flex h-full max-w-md flex-col px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-ink/70">
            {index + 1} of {SLIDES.length}
          </span>
          <button type="button" onClick={() => setSetting("tourDone", true)} className="min-h-11 px-2 text-sm font-bold text-ink/80">
            Skip
          </button>
        </div>
        <div
          className="min-h-0 flex-1 touch-pan-y overflow-hidden"
          onPointerDown={(event) => {
            start.current = event.clientX;
          }}
          onPointerMove={(event) => {
            if (start.current !== null) setDrag(event.clientX - start.current);
          }}
          onPointerUp={() => {
            if (drag < -60) go(index + 1);
            else if (drag > 60) go(index - 1);
            start.current = null;
            setDrag(0);
          }}
          onPointerCancel={() => {
            start.current = null;
            setDrag(0);
          }}
        >
          <div
            className={`flex h-full ${drag ? "" : "transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)]"}`}
            style={{ transform: `translateX(calc(${-index * 100}% + ${drag}px))` }}
          >
            {SLIDES.map((item, position) => {
              const Art = ART[position];
              return (
                <div key={item.eyebrow} className="flex h-full w-full shrink-0 flex-col">
                  <div className="grid min-h-0 flex-1 place-items-center py-4">{position === index ? <Art /> : null}</div>
                  <p className="text-xs font-bold font-mono uppercase tracking-[0.06em]" style={{ color: item.accent }}>
                    {item.eyebrow}
                  </p>
                  <h2
                    className={`mt-2 text-[38px] leading-[1.0] ${item.serif ? "font-serif font-extrabold" : "font-display font-extrabold tracking-tight"}`}
                  >
                    {item.title}
                  </h2>
                  <p className="mt-3 text-base leading-snug text-ink/80">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-6 flex gap-1.5" aria-hidden>
          {SLIDES.map((item, position) => (
            <span
              key={item.eyebrow}
              className="h-2 rounded-full transition-all duration-300"
              style={{ width: position === index ? 24 : 8, background: position === index ? slide.accent : "rgba(30,27,24,0.25)" }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(index + 1)}
          className="print-button mt-5 min-h-14 rounded-2xl font-display text-lg font-black transition-colors duration-500"
          style={{ background: slide.accent, color: slide.ink }}
        >
          {last ? "Let's play" : "Next"}
        </button>
      </div>
    </div>
  );
}
