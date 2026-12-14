"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { feel } from "@/lib/client/feedback";
import { Suit } from "./Icon";

type Side = "table" | "deck";
type Flip = { to: Side; sx: number; sy: number; phase: "toss" | "cover" };

const PATH: Record<Side, string> = { table: "/", deck: "/deck" };
const BG: Record<Side, string> = { table: "#0d3a2b", deck: "#6b1424" };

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
        background: table
          ? "radial-gradient(circle at 35% 30%, #ffe08a, #f4b63f 45%, #b9801c 100%)"
          : "radial-gradient(circle at 35% 30%, #f6d48c, #d9a441 45%, #8f6419 100%)",
        boxShadow: "inset 0 0 0 10px rgba(0,0,0,0.12), inset 0 0 0 14px rgba(255,255,255,0.25)",
      }}
    >
      <div
        className="grid h-[72%] w-[72%] place-items-center rounded-full"
        style={{ background: BG[side], boxShadow: "inset 0 6px 18px rgba(0,0,0,0.45)" }}
      >
        {table ? (
          <span className="font-display text-7xl font-extrabold" style={{ color: "#f4b63f" }}>
            R
          </span>
        ) : (
          <Suit suit="spade" size={72} className="text-ivory" />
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
          style={{ transform: `translateZ(${-index - 1}px)`, background: index % 2 ? "#a7741c" : "#8a5e14" }}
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
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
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
      <div className="backdrop-in absolute inset-0" style={{ background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0.35), rgba(0,0,0,0.75))" }} />
      {flip.phase === "cover" ? <div className="absolute inset-0" style={{ background: BG[flip.to] }} /> : null}
      <div className="absolute inset-0 grid place-items-center" style={{ perspective: 1100 }}>
        <div className="coin-toss-shadow absolute h-10 w-40 translate-y-28 rounded-[50%] bg-black/60 blur-md" />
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
