"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { buzz } from "@/lib/client/haptics";
import { queueReplay } from "@/lib/client/launch";
import { deleteGame, useRecords, whenText, type HistoryEntry } from "@/lib/client/records";
import { useSettings } from "@/lib/client/settings";
import { Icon, Suit } from "../Icon";
import { Sheet } from "../shell/Sheet";
import { EmptyState, TabPage } from "../shell/TabPage";
import { THEME } from "../shell/theme";
import { PlayerAvatar } from "./Avatar";

type Filter = "all" | "table" | "deck";

function Thumb({ entry, size = 56 }: { entry: HistoryEntry; size?: number }) {
  if (entry.side === "table" && entry.photo) {
    return <img src={entry.photo} alt="" className="shrink-0 rounded-2xl object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      aria-hidden
      className={`grid shrink-0 place-items-center rounded-2xl ${entry.side === "table" ? "bg-riso text-paper" : "bg-cobalt text-paper"}`}
      style={{ width: size, height: size }}
    >
      {entry.side === "table" ? (
        <span className="font-display text-2xl font-extrabold">R</span>
      ) : (
        <Suit suit={(["spade", "heart", "diamond", "club"] as const)[entry.name.length % 4]} size={Math.round(size * 0.45)} />
      )}
    </span>
  );
}

function resultLine(entry: HistoryEntry) {
  if (!entry.winners.length) return "No winner";
  return entry.winners.length > 1 ? `Tie: ${entry.winners.join(" & ")}` : `${entry.winners[0]} won`;
}

export function replay(entry: HistoryEntry, players: string[] = entry.players) {
  try {
    if (entry.side === "table") {
      window.localStorage.setItem(
        "rulette-game",
        JSON.stringify({
          game: entry.game,
          players,
          scores: players.map(() => 0),
          round: 1,
          turn: 0,
          houseRules: [],
          history: [],
          photo: entry.photo,
          minutes: entry.minutes,
          mood: entry.mood,
          objects: entry.objects,
          pastGames: [entry.game.name],
        }),
      );
    } else {
      window.localStorage.setItem(
        "rulette-deck",
        JSON.stringify({
          gameId: entry.gameId,
          filter: entry.filter,
          variations: entry.variations,
          names: players,
          scores: players.map(() => 0),
          hand: 1,
          dealer: 0,
        }),
      );
    }
    queueReplay(entry.side);
    return true;
  } catch {
    return false;
  }
}

export function HistoryScreen() {
  const router = useRouter();
  const theme = THEME[useSettings().side];
  const { ready, history } = useRecords();
  const [filter, setFilter] = useState<Filter>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const shown = history.filter((entry) => filter === "all" || entry.side === filter);
  const open = history.find((entry) => entry.id === openId) ?? null;
  const tally = new Map<string, number>();
  history.forEach((entry) => entry.winners.forEach((name) => tally.set(name, (tally.get(name) ?? 0) + 1)));
  const leader = [...tally.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <TabPage title="History">
      {!ready ? (
        <div className="mt-6 grid gap-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="shimmer h-20 rounded-3xl opacity-40" />
          ))}
        </div>
      ) : history.length ? (
        <>
          <p className={`mt-1 text-sm ${theme.soft}`}>
            {history.length} {history.length === 1 ? "game" : "games"} played
            {leader ? ` · ${leader[0]} leads with ${leader[1]} ${leader[1] === 1 ? "win" : "wins"}` : ""}
          </p>
          <div className="mt-4 grid grid-cols-3 gap-2" role="tablist" aria-label="Filter games">
            {(["all", "table", "deck"] as Filter[]).map((value) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={filter === value}
                onClick={() => {
                  buzz("tap");
                  setFilter(value);
                }}
                className={`min-h-11 rounded-full text-sm font-bold capitalize transition ${filter === value ? theme.accentBg : `border-2 ${theme.ring}`}`}
              >
                {value}
              </button>
            ))}
          </div>
          <div className="mt-4 grid gap-2">
            {shown.map((entry, index) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => {
                  buzz("tap");
                  setConfirm(false);
                  setOpenId(entry.id);
                }}
                style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
                className={`fade-up flex w-full min-w-0 items-center gap-3 overflow-hidden rounded-3xl p-3 text-left active:scale-[0.99] ${theme.card}`}
              >
                <Thumb entry={entry} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-lg font-extrabold leading-tight">{entry.name}</span>
                  <span className="block truncate text-sm text-ink/60">
                    {resultLine(entry)} · {whenText(entry.at)}
                  </span>
                </span>
                <span className="flex shrink-0 -space-x-2">
                  {entry.players.slice(0, 3).map((name, position) => (
                    <PlayerAvatar key={position} name={name} size={26} className="ring-2 ring-paper" />
                  ))}
                </span>
              </button>
            ))}
            {!shown.length ? <p className={`py-8 text-center ${theme.soft}`}>No {filter} games yet.</p> : null}
          </div>
        </>
      ) : (
        <EmptyState
          icon={<Icon name="clock" size={36} />}
          heading="Every game, remembered."
          body="Finish a game on either side and it lands here with the winner and the scores. Invented games can be replayed without the AI."
        >
          <Link href={theme.path} className={`inline-flex min-h-14 items-center rounded-full px-7 font-display text-lg font-bold ${theme.accentBg}`}>
            Play a game
          </Link>
        </EmptyState>
      )}

      {open ? (
        <Sheet label={open.name} onClose={() => setOpenId(null)}>
          {open.side === "table" && open.photo ? (
            <img src={open.photo} alt="The table" className="aspect-[16/9] w-full rounded-3xl object-cover" />
          ) : null}
          <div className="mt-4 flex items-start gap-3">
            {open.side === "deck" || !open.photo ? <Thumb entry={open} size={52} /> : null}
            <div className="min-w-0">
              <p className={`text-[11px] font-bold font-mono uppercase tracking-[0.06em] ${open.side === "table" ? "text-riso" : "text-cobalt"}`}>
                {open.side === "table" ? "Table · invented" : "Deck"} · {whenText(open.at)}
              </p>
              <p className="font-display text-3xl font-extrabold leading-tight tracking-tight">{open.name}</p>
            </div>
          </div>
          <ol className="mt-4 grid gap-1.5">
            {open.players
              .map((name, index) => ({ name, score: open.scores[index] ?? 0 }))
              .sort((a, b) => (open.lowestWins ? a.score - b.score : b.score - a.score))
              .map((row, index) => (
                <li key={index} className={`flex items-center gap-3 rounded-2xl px-3 py-2 ${open.winners.includes(row.name) ? "bg-sun/30" : "bg-ink/5"}`}>
                  <span className="w-5 text-center font-display font-extrabold text-ink/50">{index + 1}</span>
                  <PlayerAvatar name={row.name} size={34} />
                  <span className="min-w-0 flex-1 truncate font-bold">{row.name}</span>
                  <span className="font-display text-xl font-extrabold tabular-nums">{row.score}</span>
                  <span className="w-14 truncate text-xs uppercase text-ink/50">{open.scoreUnit}</span>
                </li>
              ))}
          </ol>
          {open.side === "table" ? (
            <details className="mt-3 rounded-2xl bg-ink/5 px-4 py-3">
              <summary className="cursor-pointer font-bold">How it plays</summary>
              <p className="mt-2 text-[15px] italic text-ink/70">{open.game.hook}</p>
              <ol className="mt-2 grid list-decimal gap-1 pl-5 text-[15px]">
                {open.game.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ol>
              <p className="mt-2 text-[15px]">
                <b>To win:</b> {open.game.winCondition}
              </p>
            </details>
          ) : open.variations.length ? (
            <p className="mt-3 text-sm text-ink/65">Variations: {open.variations.join(", ")}</p>
          ) : null}
          <button
            type="button"
            onClick={() => {
              buzz("good");
              if (replay(open)) router.push(open.side === "table" ? "/" : "/deck");
            }}
            className={`mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full font-display text-lg font-bold ${
              open.side === "table" ? "bg-riso text-paper" : "bg-cobalt text-paper"
            }`}
          >
            <Icon name="refresh" size={20} />
            Play again{open.side === "table" ? ", no AI needed" : ""}
          </button>
          <button
            type="button"
            onClick={() => {
              if (!confirm) {
                buzz("bad");
                setConfirm(true);
                return;
              }
              void deleteGame(open.id);
              setOpenId(null);
            }}
            className={`mt-2 min-h-12 w-full rounded-full font-bold ${confirm ? "bg-ember text-paper" : "text-ember"}`}
          >
            {confirm ? "Tap again to delete" : "Delete from history"}
          </button>
        </Sheet>
      ) : null}
    </TabPage>
  );
}
