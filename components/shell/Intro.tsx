"use client";

import type { CSSProperties } from "react";
import { Rulo } from "../Rulo";

type Piece = { x: number; y: number; w: number; h: number; from: [number, number]; rot: number; delay: number; className: string; scan?: boolean };

const PIECES: Piece[] = [
  { x: -150, y: -190, w: 62, h: 62, from: [-260, -360], rot: -8, delay: 1.5, className: "rounded-full bg-sun", scan: true },
  { x: 92, y: -200, w: 48, h: 48, from: [260, -380], rot: 10, delay: 1.75, className: "rounded-full bg-sun" },
  { x: 40, y: -120, w: 96, h: 46, from: [320, -120], rot: -12, delay: 2.0, className: "rounded-xl bg-[#f2a5b5] eraser", scan: true },
  { x: -170, y: -10, w: 52, h: 52, from: [-320, 40], rot: 0, delay: 2.25, className: "rounded-full bg-cobalt" },
  { x: -140, y: 130, w: 124, h: 22, from: [-300, 320], rot: -12, delay: 2.5, className: "rounded-full bg-cobalt" },
  { x: 100, y: 120, w: 56, h: 56, from: [300, 360], rot: 6, delay: 2.75, className: "rounded-full bg-sun" },
];

const CARDS = [
  { x: -170, y: -150, rot: -14, label: "Stack & balance", title: "Tower of Debt", color: "#d9361f" },
  { x: -75, y: -185, rot: 0, label: "Trading", title: "Swap Shop", color: "#1f7a52" },
  { x: 20, y: -150, rot: 14, label: "Speed", title: "Grab the Key", color: "#2c56d6" },
];

const NAME = "Rulette";
const TAG = "No. 01 · party games from your pockets";

function vars(values: Record<string, string>) {
  return values as CSSProperties;
}

export function Intro({ onDone }: { onDone: () => void }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label="Rulette intro. Tap to skip."
      onClick={onDone}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") onDone();
      }}
      onAnimationEnd={(event) => {
        if (event.animationName === "intro-exit") onDone();
      }}
      className="intro-exit felt fixed inset-0 z-[97] cursor-pointer overflow-hidden"
    >
      <div className="absolute left-1/2 top-[42%] h-0 w-0">
        {[
          [-120, -40, -35],
          [70, -40, 35],
          [-135, 70, 30],
          [80, 70, -30],
          [-6, -135, 90],
        ].map(([x, y, rot], index) => (
          <span
            key={index}
            className="intro-lines absolute h-1 w-10 rounded-full bg-ink/55"
            style={{ left: x, top: y, transform: `rotate(${rot}deg)` }}
          />
        ))}

        {PIECES.map((piece, index) => (
          <div
            key={index}
            className="absolute"
            style={{
              left: piece.x,
              top: piece.y,
              width: piece.w,
              height: piece.h,
              ...vars({
                "--fx": `${piece.from[0]}px`,
                "--fy": `${piece.from[1]}px`,
                "--sx": `${-piece.x - piece.w / 2}px`,
                "--sy": `${-piece.y - piece.h / 2}px`,
              }),
              animation: `intro-in 520ms cubic-bezier(0.2,0.9,0.3,1.25) ${piece.delay}s both, intro-out 420ms ease-in 3.5s forwards`,
            }}
          >
            <div
              className={`relative h-full w-full overflow-hidden border-[3px] border-ink shadow-[4px_4px_0_#d9361f] ${piece.className}`}
              style={{ transform: `rotate(${piece.rot}deg)` }}
            >
              {piece.className.includes("eraser") ? <span className="absolute inset-y-0 right-0 w-[46%] bg-cobalt" /> : null}
            </div>
            {piece.scan ? (
              <span
                className="lock-on absolute -inset-2.5 rounded-2xl border-[3px] border-dashed border-riso"
                style={{ animationDelay: `${piece.delay + 0.45}s` }}
              />
            ) : null}
          </div>
        ))}

        {CARDS.map((card, index) => (
          <div
            key={card.title}
            className="absolute h-[200px] w-[150px]"
            style={{
              left: card.x,
              top: card.y,
              ...vars({ "--sx": `${-card.x - 75}px`, "--sy": `${150 - card.y - 100}px` }),
              animation: `intro-card 480ms cubic-bezier(0.2,0.9,0.3,1.15) ${3.95 + index * 0.13}s both, intro-out 380ms ease-in 4.95s forwards`,
            }}
          >
            <div
              className="h-full w-full rounded-2xl border-[3px] border-ink bg-paper p-3.5"
              style={{ transform: `rotate(${card.rot}deg)`, boxShadow: `5px 5px 0 ${card.color}` }}
            >
              <p className="font-mono text-[10px] font-bold uppercase" style={{ color: card.color }}>
                {card.label}
              </p>
              <p className="mt-1.5 font-display text-2xl font-black leading-[1.05]">{card.title}</p>
              <div className="mt-3.5 h-1.5 rounded-full bg-ink/15" />
              <div className="mt-2 h-1.5 w-4/5 rounded-full bg-ink/15" />
              <div className="mt-2 h-1.5 w-3/5 rounded-full bg-ink/15" />
            </div>
          </div>
        ))}

        <div className="intro-coin absolute left-[-85px] top-[-85px] h-[170px] w-[170px]">
          <div className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-full bg-ink" />
          <div className="intro-coin-flip preserve-3d absolute inset-0">
            {[false, true].map((back) => (
              <div
                key={String(back)}
                className="backface-hidden halftone absolute inset-0 grid place-items-center rounded-full border-4 border-ink bg-riso"
                style={{ transform: back ? "rotateY(180deg)" : undefined }}
              >
                <div className="grid h-[70%] w-[70%] place-items-center rounded-full border-[3px] border-ink bg-paper font-display text-7xl font-black">
                  {back ? "R" : ""}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute left-[10px] top-[-240px]">
          <span className="intro-pop block" style={{ animationDelay: "6.5s" }}>
            <Rulo mood="ruling" style="strict" size={160} />
          </span>
        </div>
        <span
          className="intro-pop absolute left-[118px] top-[-262px] rotate-[10deg] border-2 border-ink bg-paper px-1.5 py-0.5 font-mono text-[11px] font-bold"
          style={{ animationDelay: "6.75s" }}
        >
          TWEET!
        </span>
        <div
          className="intro-pop absolute left-[-172px] top-[-228px] rounded-[18px_18px_4px_18px] border-[3px] border-ink bg-sun px-3 py-2 font-display text-xl font-black shadow-[4px_4px_0_#d9361f]"
          style={{ animationDelay: "6.95s" }}
        >
          Game on!
        </div>

        <h1 className="absolute left-[-180px] top-[50px] w-[360px] text-center font-display text-[64px] font-black leading-none tracking-[-0.04em]">
          {NAME.split("").map((letter, index) => (
            <span key={index} className="intro-letter inline-block" style={{ animationDelay: `${5.45 + index * 0.07}s` }}>
              {letter}
            </span>
          ))}
          <span className="intro-letter inline-block text-riso" style={{ animationDelay: `${5.45 + NAME.length * 0.07}s` }}>
            .
          </span>
        </h1>
        <p className="absolute left-[-180px] top-[128px] flex w-[360px] justify-center" style={{ animation: "intro-show 1ms linear 5.95s both" }}>
          <span
            className="intro-type inline-block overflow-hidden whitespace-nowrap border-r-[6px] border-ink font-mono text-xs font-bold uppercase"
            style={{ ...vars({ "--chars": String(TAG.length) }) }}
          >
            {TAG}
          </span>
        </p>
      </div>

      <p className="intro-hint absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] text-center font-mono text-[11px] font-bold uppercase text-ink/60">
        Tap to skip
      </p>
    </div>
  );
}
