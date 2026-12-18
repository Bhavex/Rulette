"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { playUrl, renderGameCard } from "@/lib/client/gameCard";
import { buzz } from "@/lib/client/haptics";
import { queuePartyStart } from "@/lib/client/launch";
import {
  MODES,
  QUICK_MINUTES,
  TEAM_TARGET,
  clearPending,
  closeParty,
  competitors,
  endParty,
  markPending,
  splitTeams,
  standings,
  startParty,
  teamNames,
  useParty,
  type Party,
  type PartyMode,
} from "@/lib/client/party";
import { sameName, statsFor, useRecords, type HistoryEntry } from "@/lib/client/records";
import type { Side } from "@/lib/client/settings";
import { feel } from "@/lib/client/feedback";
import type { Game } from "@/lib/types";
import { Avatar } from "../crew/Avatar";
import { CrewPicker } from "../crew/CrewPicker";
import { replay } from "../crew/HistoryScreen";
import { Confetti } from "../EndScreen";
import { Icon } from "../Icon";
import { FlapNumber } from "../PlayScreen";
import { Rulo } from "../Rulo";
import { Sheet } from "../shell/Sheet";
import { TabPage } from "../shell/TabPage";
import { Button, Segmented } from "../ui";

const MAX_PLAYERS: Record<PartyMode, number> = { tournament: 6, teams: 10, quickfire: 6 };
const MODE_ORDER: PartyMode[] = ["tournament", "teams", "quickfire"];
const MODE_ACCENT: Record<PartyMode, string> = { tournament: "#d9361f", teams: "#2c56d6", quickfire: "#1f7a52" };

export function PartyScreen() {
  const party = useParty();
  const [mode, setMode] = useState<PartyMode | null>(null);

  return (
    <TabPage title="Party">
      {party ? (
        party.finishedAt ? (
          <Finished party={party} />
        ) : (
          <Active party={party} />
        )
      ) : mode ? (
        <Setup mode={mode} onBack={() => setMode(null)} />
      ) : (
        <Home onPick={setMode} />
      )}
    </TabPage>
  );
}

function Home({ onPick }: { onPick: (mode: PartyMode) => void }) {
  return (
    <>
      <p className="mt-2 max-w-[320px] text-[15px] leading-snug text-ink/75">
        One crew, a whole night of games, and a leaderboard that keeps score across all of them.
      </p>
      <div className="mt-5 grid gap-3">
        {MODE_ORDER.map((mode, index) => (
          <button
            key={mode}
            type="button"
            onClick={() => {
              buzz("tap");
              onPick(mode);
            }}
            style={{ animationDelay: `${index * 120}ms`, boxShadow: `5px 5px 0 ${MODE_ACCENT[mode]}` }}
            className="fade-up relative rounded-[24px] border-2 border-ink bg-paper p-5 text-left active:translate-x-[2px] active:translate-y-[2px]"
          >
            <span className="font-mono text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: MODE_ACCENT[mode] }}>
              {MODES[mode].kicker}
            </span>
            <span className="mt-1 block font-display text-[30px] font-black leading-none">{MODES[mode].title}</span>
            <span className="mt-2 block text-[15px] leading-snug text-ink/75">{MODES[mode].line}</span>
            <span className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border-2 border-ink">
              <Icon name="right" size={18} />
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

function Setup({ mode, onBack }: { mode: PartyMode; onBack: () => void }) {
  const { history } = useRecords();
  const [players, setPlayers] = useState<string[]>([]);
  const [typed, setTyped] = useState("");
  const [games, setGames] = useState(3);
  const [split, setSplit] = useState<"random" | "balanced">("random");
  const [teams, setTeams] = useState<string[][] | null>(null);
  const [names, setNames] = useState<string[]>(() => teamNames());
  const max = MAX_PLAYERS[mode];
  const minimum = mode === "teams" ? 2 : 2;

  function changePlayers(next: string[]) {
    setPlayers(next);
    setTeams(null);
  }

  function toggle(name: string) {
    if (players.some((player) => sameName(player, name))) changePlayers(players.filter((player) => !sameName(player, name)));
    else if (players.length < max) changePlayers([...players, name]);
  }

  function add(event: FormEvent) {
    event.preventDefault();
    const clean = typed.trim().slice(0, 16);
    if (!clean || players.some((player) => sameName(player, clean)) || players.length >= max) return;
    changePlayers([...players, clean]);
    setTyped("");
  }

  function makeTeams(how: "random" | "balanced" = split) {
    feel("deal");
    setTeams(splitTeams(players, how === "balanced" ? (name) => statsFor(name, history).rate : null));
  }

  function begin() {
    feel("place");
    if (mode === "teams") {
      const groups = teams ?? splitTeams(players, null);
      startParty({
        mode,
        players,
        teams: groups.map((members, index) => ({ name: names[index].trim() || `Team ${index + 1}`, members })),
        target: TEAM_TARGET,
      });
    } else startParty({ mode, players, teams: null, target: mode === "tournament" ? games : 0 });
    onBack();
  }

  const ready = players.length >= minimum && (mode !== "teams" || players.length >= 2);

  return (
    <>
      <button type="button" onClick={onBack} className="mt-2 inline-flex min-h-11 items-center gap-2 self-start font-bold">
        <Icon name="left" size={18} />
        All modes
      </button>
      <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: MODE_ACCENT[mode] }}>
        {MODES[mode].kicker}
      </p>
      <h2 className="mt-1 font-display text-[38px] font-black leading-none tracking-tight">{MODES[mode].title}</h2>

      <section className="mt-6">
        <p className="font-display text-xl font-black">Who&apos;s playing?</p>
        <p className="mt-0.5 text-sm text-ink/65">
          2 to {max} players{mode === "teams" ? ". Four or more makes better teams" : ""}.
        </p>
        <div className="mt-3">
          <CrewPicker selected={players} onToggle={toggle} />
        </div>
        <form onSubmit={add} className="mt-3 flex gap-2">
          <input
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
            placeholder="Add a name"
            maxLength={16}
            className="min-h-12 min-w-0 flex-1 rounded-2xl bg-paper px-4 text-base ring-2 ring-ink outline-none focus:ring-[3px]"
          />
          <button type="submit" aria-label="Add player" className="grid h-12 w-12 place-items-center rounded-2xl bg-ink text-paper">
            <Icon name="plus" size={20} />
          </button>
        </form>
        {players.length ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {players.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => toggle(name)}
                  aria-label={`Remove ${name}`}
                  className="flex min-h-11 items-center gap-2 rounded-full border-2 border-ink bg-paper py-1 pl-1 pr-3 text-sm font-bold"
                >
                  <Avatar name={name} size={32} />
                  {name}
                  <Icon name="x" size={14} />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {mode === "tournament" ? (
        <section className="mt-6">
          <p className="font-display text-xl font-black">How many games?</p>
          <div className="mt-3">
            <Segmented
              value={games}
              onChange={setGames}
              options={[
                { value: 3, label: "3", hint: "About 45 min" },
                { value: 4, label: "4", hint: "About an hour" },
                { value: 5, label: "5", hint: "The long night" },
              ]}
            />
          </div>
        </section>
      ) : null}

      {mode === "teams" ? (
        <section className="mt-6">
          <p className="font-display text-xl font-black">Make the teams</p>
          <div className="mt-3">
            <Segmented
              value={split}
              onChange={(value) => {
                setSplit(value);
                if (players.length >= 2) makeTeams(value);
              }}
              options={[
                { value: "random", label: "Random", hint: "Pure luck" },
                { value: "balanced", label: "Balanced", hint: "Uses past wins" },
              ]}
            />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            {[0, 1].map((index) => (
              <div key={index} className="rounded-2xl border-2 border-ink bg-paper p-3" style={{ boxShadow: `4px 4px 0 ${index ? "#2c56d6" : "#d9361f"}` }}>
                <input
                  value={names[index]}
                  onChange={(event) => setNames(names.map((name, at) => (at === index ? event.target.value.slice(0, 18) : name)))}
                  aria-label={`Team ${index + 1} name`}
                  className="w-full bg-transparent font-display text-lg font-black leading-tight outline-none"
                />
                <ul className="mt-2 min-h-10 space-y-1 text-sm">
                  {teams ? (
                    teams[index].map((member) => <li key={member}>{member}</li>)
                  ) : (
                    <li className="text-ink/50">{players.length >= 2 ? "Tap Make teams" : "Add players first"}</li>
                  )}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Button variant="ghost" className="min-h-12 whitespace-nowrap px-3 text-base" disabled={players.length < 2} onClick={() => makeTeams()}>
              <Icon name="refresh" size={18} />
              {teams ? "Shuffle" : "Make teams"}
            </Button>
            <Button variant="ghost" className="min-h-12 whitespace-nowrap px-3 text-base" onClick={() => setNames(teamNames())}>
              New names
            </Button>
          </div>
        </section>
      ) : null}

      {mode === "quickfire" ? (
        <p className="mt-6 rounded-2xl border-2 border-dashed border-ink/40 p-4 text-[15px] leading-snug text-ink/75">
          Scan your table once. After that, every game is {QUICK_MINUTES} minutes and Rulo picks it for you, so the next one starts in one tap.
        </p>
      ) : null}

      <div className="mt-auto pt-8">
        <Button className="w-full" disabled={!ready} onClick={begin}>
          Start the party
        </Button>
      </div>
    </>
  );
}

function Leaderboard({ party }: { party: Party }) {
  const rows = standings(party);
  const unit = party.mode === "teams" ? "wins" : "pts";
  return (
    <ol className="grid gap-2">
      {rows.map((row, index) => (
        <li
          key={row.name}
          className={`flex items-center gap-3 rounded-2xl border-2 border-ink px-3 py-2.5 ${index === 0 && row.points > 0 ? "bg-sun" : "bg-paper"}`}
        >
          <span className="w-6 text-center font-display text-xl font-black">{index + 1}</span>
          <Avatar name={row.name} size={36} />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-display text-lg font-black leading-tight">{row.name}</span>
            {row.members.length ? <span className="block truncate text-xs text-ink/65">{row.members.join(", ")}</span> : null}
          </span>
          <span className="relative text-right font-display text-3xl font-black tabular-nums text-riso">
            <FlapNumber value={row.points} />
          </span>
          <span className="w-7 font-mono text-[10px] font-bold uppercase text-ink/60">{unit}</span>
        </li>
      ))}
    </ol>
  );
}

function progressLine(party: Party) {
  const played = party.results.length;
  if (party.mode === "tournament") return played >= party.target ? "All games played" : `Game ${played + 1} of ${party.target}`;
  if (party.mode === "teams") return `First to ${party.target} wins · game ${played + 1}`;
  return played ? `${played} quick ${played === 1 ? "game" : "games"} played` : "Ready for the first game";
}

function Active({ party }: { party: Party }) {
  const router = useRouter();
  const { history } = useRecords();
  const [picking, setPicking] = useState(false);
  const [ending, setEnding] = useState(false);
  const players = competitors(party);
  const favourites = history.filter((entry, index, all) => all.findIndex((other) => other.name === entry.name) === index).slice(0, 8);

  function go(side: Side) {
    router.push(side === "table" ? "/" : "/deck");
  }

  function launch(side: Side, extra: { minutes?: 5 | 10 | 15; auto?: boolean } = {}) {
    feel("place");
    markPending(side);
    queuePartyStart({ side, players, minutes: extra.minutes, objects: extra.auto ? (party.objects ?? undefined) : undefined, auto: extra.auto });
    go(side);
  }

  function replayFavourite(entry: HistoryEntry) {
    setPicking(false);
    markPending(entry.side);
    if (replay(entry, players)) go(entry.side);
    else clearPending();
  }

  return (
    <>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em]" style={{ color: MODE_ACCENT[party.mode] }}>
            {MODES[party.mode].title}
          </p>
          <h2 className="mt-1 font-display text-[32px] font-black leading-none tracking-tight">{progressLine(party)}</h2>
        </div>
        <Rulo mood={party.pending ? "thinking" : "idle"} size={78} />
      </div>

      <div className="mt-5">
        <Leaderboard party={party} />
      </div>

      {party.pending ? (
        <section className="print-box mt-5 rounded-[24px] bg-paper p-5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-riso">Game in progress</p>
          <p className="mt-1 font-display text-2xl font-black leading-tight">Finish it and the points land here.</p>
          <p className="mt-1 text-sm text-ink/70">End the game with the Finish button so Rulo can score it.</p>
          <div className="mt-4 grid gap-2">
            <Button onClick={() => go(party.pending?.side ?? "table")}>Back to the game</Button>
            <Button variant="ghost" className="min-h-12 text-base" onClick={clearPending}>
              It didn&apos;t count, skip it
            </Button>
          </div>
        </section>
      ) : party.mode === "quickfire" ? (
        <section className="mt-5">
          <Button className="w-full" onClick={() => launch("table", { minutes: QUICK_MINUTES, auto: Boolean(party.objects?.length) })}>
            <Icon name="dice" size={20} />
            {party.objects?.length ? "Next quick game" : "Scan the table to start"}
          </Button>
          <p className="mt-2 text-center text-sm text-ink/65">
            {party.objects?.length ? "Same table, a brand-new 5-minute game." : "Every game after this one starts in a single tap."}
          </p>
        </section>
      ) : (
        <section className="mt-5">
          <p className="font-display text-xl font-black">Pick the next game</p>
          <div className="mt-3 grid gap-2">
            <NextOption icon="camera" title="Invent one from the table" line="Snap what's on the table and Rulo invents a game" onClick={() => launch("table")} />
            <NextOption icon="cards" title="Play a card classic" line="Deal three classics that fit your group. No internet needed" onClick={() => launch("deck")} />
            <NextOption
              icon="clock"
              title="Replay a favourite"
              line={favourites.length ? "Play a game from your history again" : "Play a game first and it shows up here"}
              disabled={!favourites.length}
              onClick={() => setPicking(true)}
            />
          </div>
        </section>
      )}

      {party.results.length ? (
        <section className="mt-6">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-ink/60">Games so far</p>
          <ol className="mt-2 grid gap-1.5">
            {party.results.map((result, index) => (
              <li key={result.historyId} className="flex items-center justify-between gap-3 border-b border-ink/15 py-2 text-sm">
                <span className="min-w-0 truncate">
                  <span className="font-bold">{index + 1}. {result.name}</span>
                </span>
                <span className="shrink-0 text-ink/70">{result.winners.length ? `${result.winners.join(" & ")} won` : "No winner"}</span>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="mt-auto pt-8">
        {ending ? (
          <div className="rounded-2xl border-2 border-ink bg-paper p-4">
            <p className="font-bold">End the party night now?</p>
            <p className="mt-1 text-sm text-ink/70">The leaderboard as it stands decides the champion.</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Button variant="ghost" className="min-h-12 text-base" onClick={() => setEnding(false)}>
                Keep playing
              </Button>
              <Button className="min-h-12 text-base" onClick={() => (party.results.length ? endParty() : closeParty())}>
                {party.results.length ? "Crown a champion" : "Cancel party"}
              </Button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setEnding(true)} className="min-h-11 w-full text-center text-sm font-bold underline underline-offset-4 text-ink/70">
            End the party night
          </button>
        )}
      </div>

      {picking ? (
        <Sheet label="Replay a favourite" onClose={() => setPicking(false)}>
          <p className="font-display text-2xl font-black">Replay a favourite</p>
          <p className="mt-1 text-sm text-ink/70">The party&apos;s players step in. Scores start from zero.</p>
          <ul className="mt-4 grid gap-2">
            {favourites.map((entry) => (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => replayFavourite(entry)}
                  className="flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-left"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-display text-lg font-black">{entry.name}</span>
                    <span className="block text-xs text-ink/60">{entry.side === "table" ? "Table game" : "Card classic"}</span>
                  </span>
                  <Icon name="right" size={18} />
                </button>
              </li>
            ))}
          </ul>
        </Sheet>
      ) : null}
    </>
  );
}

function NextOption({
  icon,
  title,
  line,
  onClick,
  disabled = false,
}: {
  icon: "camera" | "cards" | "clock";
  title: string;
  line: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-ink bg-paper px-4 py-3 text-left disabled:opacity-45 active:bg-sun"
    >
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-ink">
        <Icon name={icon} size={20} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-lg font-black leading-tight">{title}</span>
        <span className="block text-sm leading-snug text-ink/65">{line}</span>
      </span>
      <Icon name="right" size={18} />
    </button>
  );
}

function Finished({ party }: { party: Party }) {
  const rows = useMemo(() => standings(party), [party]);
  const top = rows[0]?.points ?? 0;
  const champions = rows.filter((row) => row.points === top && top > 0);
  const podium = [rows[1], rows[0], rows[2]];
  const heights = [96, 136, 72];
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const title = champions.length > 1 ? `${champions.map((row) => row.name).join(" & ")} share the crown` : champions[0] ? `${champions[0].name} wins the night` : "Nobody scored";

  useEffect(() => {
    let url = "";
    let cancelled = false;
    const game = {
      name: "Champion of the night",
      hook: `${MODES[party.mode].title} · ${party.results.length} ${party.results.length === 1 ? "game" : "games"} played`,
      rules: party.results.map((result) => `${result.name}: ${result.winners.length ? `${result.winners.join(" & ")} won` : "no winner"}`),
      lowestWins: false,
      scoreUnit: party.mode === "teams" ? "wins" : "pts",
    } as Game;
    renderGameCard({
      game,
      players: rows.map((row) => row.name),
      scores: rows.map((row) => row.points),
      photo: null,
      url: playUrl(),
      kicker: "RULETTE  ·  PARTY NIGHT",
      rulesTitle: "THE NIGHT",
    })
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setCard({ blob, url });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [party, rows]);

  async function share() {
    if (!card) return;
    const file = new File([card.blob], "rulette-champion.png", { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: "Champion of the night", text: title }).catch(() => undefined);
      return;
    }
    const link = document.createElement("a");
    link.href = card.url;
    link.download = file.name;
    link.click();
  }

  return (
    <>
      <Confetti />
      <div className="mt-4 flex flex-col items-center text-center">
        <Rulo mood="celebrating" size={104} />
        <p className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-riso">Champion of the night</p>
        <h2 className="mt-1 max-w-[330px] font-display text-[38px] font-black leading-[0.95] tracking-tight">{title}</h2>
      </div>
      <div className="mt-6 grid grid-cols-3 items-end gap-2">
        {podium.map((row, index) =>
          row ? (
            <div key={row.name} className="flex flex-col items-center gap-2">
              <Avatar name={row.name} size={index === 1 ? 56 : 44} />
              <span className="max-w-full truncate text-center font-display text-base font-black leading-tight">{row.name}</span>
              <div
                className="rise-in flex w-full flex-col items-center justify-start rounded-t-2xl border-2 border-b-0 border-ink pt-2"
                style={{ height: heights[index], background: index === 1 ? "#ffd23f" : "#f8f3e8", animationDelay: `${[200, 0, 400][index]}ms` }}
              >
                <span className="font-display text-3xl font-black">{[2, 1, 3][index]}</span>
                <span className="font-mono text-[11px] font-bold">{row.points} {party.mode === "teams" ? "wins" : "pts"}</span>
              </div>
            </div>
          ) : (
            <div key={index} />
          ),
        )}
      </div>
      <div className="h-1 rounded-full bg-ink" />
      {rows.length > 3 ? (
        <ol className="mt-4 grid gap-1.5" start={4}>
          {rows.slice(3).map((row, index) => (
            <li key={row.name} className="flex justify-between border-b border-ink/15 py-2 text-sm">
              <span className="font-bold">
                {index + 4}. {row.name}
              </span>
              <span>{row.points} pts</span>
            </li>
          ))}
        </ol>
      ) : null}
      <div className="mt-auto grid gap-3 pt-8">
        <Button onClick={share} disabled={!card}>
          {card ? "Share the champion card" : "Drawing the card…"}
        </Button>
        <Button variant="ghost" onClick={closeParty}>
          New party night
        </Button>
      </div>
    </>
  );
}
