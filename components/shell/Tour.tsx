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
    body: "Point the camera at whatever's lying around: coins, pens, a phone, a bottle cap. Rulette spots each piece and invents three games that use them.",
    bg: "#0d3a2b",
    accent: "#f4b63f",
    ink: "#1d1a16",
  },
  {
    eyebrow: "Flip",
    title: "No table stuff? Flip for cards.",
    body: "Tap the coin in the middle of the bar. The Deck side picks a card game for your crew, with every rule and a score keeper. No internet needed.",
    bg: "#6b1424",
    accent: "#d9a441",
    ink: "#2b060e",
    serif: true,
  },
  {
    eyebrow: "Settle it",
    title: "Arguing? Ask Rulo.",
    body: "Hold the mic and say what happened. Rulo, your referee, makes the call and moves the points. Pick Strict, Dramatic or Chill in Settings.",
    bg: "#0d3a2b",
    accent: "#f4b63f",
    ink: "#1d1a16",
  },
];

function TableArt() {
  return (
    <div className="relative h-64 w-56">
      <div className="absolute inset-0 rounded-[34px] border-[6px] border-cream/90" />
      <span className="absolute left-7 top-12 h-11 w-11 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe08a,#d39b2a)]" />
      <span className="absolute left-24 top-28 h-16 w-16 rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#9aa3ab)]" />
      <span className="absolute left-9 top-48 h-2.5 w-32 -rotate-[10deg] rounded bg-[#2a5bd7]" />
      {[
        { box: "left-4 top-9 h-[68px] w-[68px]", tag: "Coin", tagPos: "left-[76px] top-6", delay: 250 },
        { box: "left-[88px] top-[104px] h-[88px] w-[88px]", tag: "Steel cup", tagPos: "left-[136px] top-[92px]", delay: 650 },
        { box: "left-6 top-[176px] h-14 w-36", tag: "Pen", tagPos: "left-[120px] top-[222px]", delay: 1050 },
      ].map((item) => (
        <div key={item.tag}>
          <span className={`lock-on absolute rounded-xl border-[3px] border-dashed border-gold ${item.box}`} style={{ animationDelay: `${item.delay}ms` }} />
          <span
            className={`lock-on absolute whitespace-nowrap rounded-full bg-gold px-2 py-0.5 text-xs font-bold text-ink ${item.tagPos}`}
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
        className="tour-coin grid h-44 w-44 place-items-center rounded-full text-velvet"
        style={{
          background: "radial-gradient(circle at 35% 30%, #f6d48c, #d9a441 45%, #8f6419 100%)",
          boxShadow: "0 30px 50px -20px rgba(0,0,0,0.7), inset 0 0 0 12px rgba(0,0,0,0.12)",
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
      <p className="type-in max-w-[230px] self-end rounded-[18px_18px_4px_18px] bg-cream/15 px-4 py-3 text-[15px]" style={{ animationDelay: "200ms" }}>
        Aman knocked the tower with his elbow. Does that count?
      </p>
      <div className="type-in max-w-[250px] self-start rounded-[18px_18px_18px_4px] bg-paper px-4 py-3 text-ink" style={{ animationDelay: "900ms" }}>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-felt">Rulo rules</p>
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
      className="fixed inset-0 z-[95] overflow-hidden text-cream transition-colors duration-500"
      style={{ backgroundColor: slide.bg }}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_60%_at_50%_0%,rgba(255,255,255,0.12),transparent_60%)]" />
      <div className="relative mx-auto flex h-full max-w-md flex-col px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-cream/70">
            {index + 1} of {SLIDES.length}
          </span>
          <button type="button" onClick={() => setSetting("tourDone", true)} className="min-h-11 px-2 text-sm font-bold text-cream/80">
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
                  <p className="text-xs font-bold uppercase tracking-[0.25em]" style={{ color: item.accent }}>
                    {item.eyebrow}
                  </p>
                  <h2
                    className={`mt-2 text-[38px] leading-[1.0] ${item.serif ? "font-serif font-semibold" : "font-display font-extrabold tracking-tight"}`}
                  >
                    {item.title}
                  </h2>
                  <p className="mt-3 text-base leading-snug text-cream/80">{item.body}</p>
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
              style={{ width: position === index ? 24 : 8, background: position === index ? slide.accent : "rgba(247,240,225,0.3)" }}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={() => go(index + 1)}
          className="mt-5 min-h-14 rounded-full font-display text-lg font-bold transition-colors duration-500 active:translate-y-px"
          style={{ background: slide.accent, color: slide.ink }}
        >
          {last ? "Let's play" : "Next"}
        </button>
      </div>
    </div>
  );
}
