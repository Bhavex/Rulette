"use client";

import { buzz } from "@/lib/client/haptics";
import { addCrew, unsavedNames, useRecords } from "@/lib/client/records";
import { Avatar } from "./Avatar";

export function SaveToCrew({ names, tone = "table" }: { names: string[]; tone?: "table" | "deck" }) {
  const { ready, crew } = useRecords();
  const missing = ready ? unsavedNames(names, crew) : [];
  if (!missing.length) return null;
  return (
    <div className={`fade-up rounded-3xl px-4 py-3 ${tone === "table" ? "bg-felt-deep/60" : "bg-velvet-deep/60"}`}>
      <p className={`text-[11px] font-bold uppercase tracking-[0.22em] ${tone === "table" ? "text-gold" : "text-brass"}`}>
        Save to your crew
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {missing.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => {
              buzz("good");
              void addCrew(name);
            }}
            className="flex min-h-11 items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3 text-sm font-bold ring-1 ring-white/20 active:bg-white/20"
          >
            <Avatar name={name} size={34} />
            {name}
            <span className="text-lg leading-none opacity-70" aria-hidden>
              +
            </span>
            <span className="sr-only">Save {name}</span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs opacity-60">Saved players keep their wins and streaks.</p>
    </div>
  );
}
