"use client";

import { calmMotion } from "@/lib/client/settings";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { feel } from "@/lib/client/feedback";
import { Suit } from "./Icon";

type Side = "table" | "deck";
type Flip = { to: Side; sx: number; sy: number; phase: "toss" | "cover" };

const PATH: Record<Side, string> = { table: "/", deck: "/deck" };
const BG: Record<Side, string> = { table: "#efe8da", deck: "#e7e3db" };
const COIN: Record<Side, string> = { table: "#d9361f", deck: "#2c56d6" };

export function requestFlip(to: Side, from: DOMRect | null) {
  const sx = from ? from.left + from.width / 2 - window.innerWidth / 2 : 0;
  const sy = from ? from.top + from.height / 2 - window.innerHeight / 2 : 0;
  window.dispatchEvent(new CustomEvent("rulette:flip", { detail: { to, sx, sy } }));
}

function Face({ side, back = false }: { side: Side; back?: boolean }) {
  const table = side === "table";
  return (
    <div
      className="backface-hidden absolute inset-0 grid place-items-center rounded-full"
      style={{
        transform: back ? "rotateY(180deg)" : undefined,
        background: COIN[side],
        border: "4px solid #1e1b18",
        backgroundImage: "radial-gradient(rgba(30,27,24,0.22) 1.6px, transparent 2px)",
        backgroundSize: "9px 9px",
      }}
    >
      <div className="grid h-[70%] w-[70%] place-items-center rounded-full border-[3px] border-ink" style={{ background: "#f8f3e8" }}>
        {table ? (
          <span className="font-display text-7xl font-black" style={{ color: "#1e1b18" }}>
            R
          </span>
        ) : (
          <Suit suit="spade" size={70} className="text-cobalt" />
        )}
      </div>
    </div>
  );
}

function Coin({ front, back }: { front: Side; back: Side }) {
  return (
    <div className="preserve-3d relative h-44 w-44">
      {Array.from({ length: 8 }, (_, index) => (
        <div
          key={index}
          className="absolute inset-0 rounded-full"
          style={{
            transform: `translateZ(${-index - 1}px)`,
            background: `repeating-conic-gradient(from ${index * 4}deg, #1e1b18 0deg 3deg, ${index % 2 ? "#4a433b" : "#5c544a"} 3deg 9deg)`,
          }}
        />
      ))}
      <Face side={front} />
      <div className="absolute inset-0 preserve-3d" style={{ transform: "translateZ(-9px)" }}>
        <Face side={back} back />
      </div>
    </div>
  );
}

export function FlipLayer() {
  const router = useRouter();
  const pathname = usePathname();
  const [flip, setFlip] = useState<Flip | null>(null);

  useEffect(() => {
    function onFlip(event: Event) {
      const detail = (event as CustomEvent<{ to: Side; sx: number; sy: number }>).detail;
      if (calmMotion()) {
        feel("land");
        router.push(PATH[detail.to]);
        return;
      }
      router.prefetch(PATH[detail.to]);
      feel("spin");
      setFlip({ ...detail, phase: "toss" });
    }
    window.addEventListener("rulette:flip", onFlip);
    return () => window.removeEventListener("rulette:flip", onFlip);
  }, [router]);

  if (!flip) return null;
  const from: Side = flip.to === "table" ? "deck" : "table";
  const arrived = flip.phase === "cover" && pathname === PATH[flip.to];

  if (arrived) {
    return (
      <div
        aria-hidden
        className="iris-out pointer-events-none fixed inset-0 z-[100] grid place-items-center"
        style={{ background: BG[flip.to] }}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setFlip(null);
        }}
      >
        <div className="face-out" style={{ perspective: 800 }}>
          <div className="relative h-44 w-44">
            <Face side={flip.to} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div aria-hidden className="fixed inset-0 z-[100] overflow-hidden">
      <div className="backdrop-in absolute inset-0" style={{ background: "radial-gradient(circle at 50% 50%, rgba(239,232,218,0.55), rgba(30,27,24,0.55))" }} />
      {flip.phase === "cover" ? <div className="absolute inset-0" style={{ background: BG[flip.to] }} /> : null}
      <div className="absolute inset-0 grid place-items-center" style={{ perspective: 1100 }}>
        <div className="coin-toss-shadow absolute h-10 w-40 translate-y-28 rounded-[50%] bg-ink/50 blur-md" />
        <div
          className="coin-toss preserve-3d"
          style={{ ["--sx" as string]: `${flip.sx}px`, ["--sy" as string]: `${flip.sy}px` }}
          onAnimationEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            feel("land");
            setFlip((current) => (current ? { ...current, phase: "cover" } : current));
            router.push(PATH[flip.to]);
          }}
        >
          <Coin front={from} back={flip.to} />
        </div>
      </div>
      {flip.phase === "toss" ? <div className="cover-fade pointer-events-none absolute inset-0" style={{ background: BG[flip.to] }} /> : null}
    </div>
  );
}
