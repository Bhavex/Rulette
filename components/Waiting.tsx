"use client";

import { useEffect, useState } from "react";
import { useSettings } from "@/lib/client/settings";
import { Rulo } from "./Rulo";

type Props = { steps: string[]; seconds: number; className?: string };

function timeLeft(elapsed: number, seconds: number) {
  const left = seconds - elapsed;
  if (left > 5) return `About ${Math.ceil(left / 5) * 5} seconds left`;
  if (left > -8) return "Almost there";
  return "Taking longer than usual. Still working on it";
}

export function Waiting({ steps, seconds, className = "" }: Props) {
  const referee = useSettings().referee;
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setElapsed((Date.now() - started) / 1000), 500);
    return () => window.clearInterval(timer);
  }, []);

  const share = elapsed / seconds;
  const progress = share < 1 ? share * 0.88 : 0.88 + 0.1 * (1 - Math.exp(1 - share));
  const step = steps[Math.min(steps.length - 1, Math.floor(share * steps.length))];

  return (
    <div className={`flex w-full items-center gap-3 rounded-[26px] border-2 border-ink bg-paper p-3 text-left text-ink ${className}`}>
      <div className="shrink-0">
        <Rulo mood="thinking" style={referee} size={72} />
      </div>
      <div className="min-w-0 flex-1">
        <p key={step} role="status" className="fade-up font-display text-lg font-extrabold leading-tight">
          {step}
        </p>
        <div aria-hidden className="mt-2 h-3 overflow-hidden rounded-full border-2 border-ink bg-paper">
          <div
            className="h-full origin-left bg-riso transition-transform duration-500 ease-linear"
            style={{ transform: `scaleX(${Math.max(0.03, progress)})` }}
          />
        </div>
        <p className="mt-1.5 text-sm text-ink/70">{timeLeft(elapsed, seconds)}</p>
      </div>
    </div>
  );
}
