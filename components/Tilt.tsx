"use client";

import { useRef, type ReactNode } from "react";
import { calmMotion } from "@/lib/client/settings";

export function Tilt({ children, className = "", strength = 14, rest = 14 }: { children: ReactNode; className?: string; strength?: number; rest?: number }) {
  const inner = useRef<HTMLDivElement>(null);

  function move(event: React.PointerEvent<HTMLDivElement>) {
    if (calmMotion()) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    if (inner.current) inner.current.style.transform = `rotateY(${x * strength}deg) rotateX(${-y * strength}deg)`;
  }

  function reset() {
    if (inner.current) inner.current.style.transform = "rotateY(0deg) rotateX(0deg)";
  }

  return (
    <div className={className} style={{ perspective: 900 }} onPointerMove={move} onPointerLeave={reset} onPointerUp={reset}>
      <div className="sway-3d preserve-3d" style={{ ["--rx" as string]: `${rest}deg` }}>
        <div ref={inner} className="preserve-3d transition-transform duration-200 ease-out">
          {children}
        </div>
      </div>
    </div>
  );
}
