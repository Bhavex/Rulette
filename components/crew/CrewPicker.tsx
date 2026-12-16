"use client";

import Link from "next/link";
import { buzz } from "@/lib/client/haptics";
import { sameName, useRecords } from "@/lib/client/records";
import { Avatar } from "./Avatar";

export function CrewPicker({
  selected,
  onToggle,
  tone = "table",
}: {
  selected: string[];
  onToggle: (name: string) => void;
  tone?: "table" | "deck";
}) {
  const { ready, crew } = useRecords();
  if (!ready) return null;
  const accent = tone === "table" ? "ring-riso" : "ring-cobalt";
  const label = tone === "table" ? "text-riso" : "text-cobalt";

  if (!crew.length) {
    return (
      <Link href="/crew" className={`text-sm font-bold underline underline-offset-4 opacity-75`}>
        Save your regulars in Crew to pick them in one tap
      </Link>
    );
  }

  return (
    <div>
      <p className={`text-[11px] font-bold font-mono uppercase tracking-[0.06em] ${label}`}>From your crew</p>
      <div className="-mx-5 mt-2 flex gap-2 overflow-x-auto px-5 pb-1">
        {crew.map((member) => {
          const on = selected.some((name) => sameName(name, member.name));
          return (
            <button
              key={member.id}
              type="button"
              aria-pressed={on}
              onClick={() => {
                buzz("tap");
                onToggle(member.name);
              }}
              className={`flex min-h-12 shrink-0 items-center gap-2 rounded-full py-1 pl-1 pr-3.5 text-sm font-bold transition ${
                on ? `bg-white/20 ring-2 ${accent}` : "bg-black/20 ring-1 ring-white/15"
              }`}
            >
              <span className={on ? "tab-pop" : ""} key={on ? "on" : "off"}>
                <Avatar name={member.name} color={member.color} size={38} />
              </span>
              {member.name}
            </button>
          );
        })}
      </div>
    </div>
  );
}
