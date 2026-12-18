"use client";

import Link from "next/link";
import { MODES, competitors, useParty } from "@/lib/client/party";
import { Icon } from "../Icon";

export function PartyBanner() {
  const party = useParty();
  if (!party || party.finishedAt || !party.pending) return null;
  return (
    <Link href="/party" className="flex min-h-12 items-center gap-3 rounded-2xl border-2 border-ink bg-sun px-4 py-2 text-ink">
      <Icon name="trophy" size={20} />
      <span className="min-w-0 flex-1">
        <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.06em]">{MODES[party.mode].title} · counts for the night</span>
        <span className="block truncate text-sm font-bold">{competitors(party).join(", ")}</span>
      </span>
      <Icon name="right" size={16} />
    </Link>
  );
}
