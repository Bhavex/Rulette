"use client";

import Link from "next/link";
import { MODES, useParty } from "@/lib/client/party";
import { Icon } from "../Icon";

export function PartyReturn() {
  const party = useParty();
  if (!party) return null;
  const label = party.finishedAt ? "See the champion" : party.pending ? "Back to party night" : "Back to the leaderboard";
  return (
    <Link
      href="/party"
      className="print-button flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-sun px-5 text-ink"
    >
      <span className="text-left">
        <span className="block font-mono text-[11px] font-bold uppercase tracking-[0.06em]">{MODES[party.mode].title}</span>
        <span className="block font-display text-xl font-black leading-tight">{label}</span>
      </span>
      <Icon name="trophy" size={24} />
    </Link>
  );
}
