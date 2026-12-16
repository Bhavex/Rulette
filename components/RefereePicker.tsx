"use client";

import { feel } from "@/lib/client/feedback";
import { setSetting, useSettings } from "@/lib/client/settings";
import { STYLE_LABEL, type RefereeStyle } from "@/lib/referee";
import { Rulo } from "./Rulo";

export function RefereePicker({ tone = "table" }: { tone?: "table" | "deck" }) {
  const current = useSettings().referee;
  const on = tone === "table" ? "bg-sun text-ink" : "bg-cobalt text-paper";
  const off = tone === "table" ? "border-2 border-ink text-ink" : "border-2 border-ink text-ink";
  return (
    <div>
      <p className={`text-[11px] font-bold font-mono uppercase tracking-[0.06em] ${tone === "table" ? "text-riso" : "text-cobalt"}`}>Referee style</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {(Object.keys(STYLE_LABEL) as RefereeStyle[]).map((style) => {
          const active = style === current;
          return (
            <button
              key={style}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setSetting("referee", style);
                feel("ruling");
              }}
              className={`flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-2xl px-1 py-2 transition ${active ? `${on} tab-pop` : off}`}
            >
              <Rulo mood={active ? "ruling" : "idle"} style={style} size={46} />
              <span className="text-sm font-bold leading-none">{STYLE_LABEL[style].label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
