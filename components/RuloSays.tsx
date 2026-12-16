"use client";

import { useSettings } from "@/lib/client/settings";
import { Rulo, type RuloMood } from "./Rulo";

export function RuloSays({
  mood = "ruling",
  text,
  tone = "table",
  size = 64,
}: {
  mood?: RuloMood;
  text: string;
  tone?: "table" | "deck";
  size?: number;
}) {
  const style = useSettings().referee;
  return (
    <div className="flex items-end gap-2">
      <Rulo key={`${mood}-${style}-${text}`} mood={mood} style={style} size={size} />
      <p
        key={text}
        className={`fade-up relative min-w-0 flex-1 rounded-[20px] rounded-bl-md px-4 py-3 text-[17px] leading-snug text-ink ${
          tone === "table" ? "bg-paper font-display font-bold" : "bg-ivory font-serif font-extrabold"
        }`}
      >
        {text}
      </p>
    </div>
  );
}
