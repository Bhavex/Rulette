"use client";

import { useEffect, useEffectEvent, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { DECK_GAMES, rankGames, type DeckFilter, type DeckGame, type Vibe } from "@/lib/deck/games";
import Link from "next/link";
import { feel } from "@/lib/client/feedback";
import { getSettings, useSettings } from "@/lib/client/settings";
import { speakLocal } from "@/lib/client/voice";
import { joinNames, line } from "@/lib/referee";
import { RefereePicker } from "../RefereePicker";
import { Rulo } from "../Rulo";
import { RuloSays } from "../RuloSays";
import { clearPartyStart, peekPartyStart, takeReplay, type PartyStart } from "@/lib/client/launch";
import { isPlaceholder, recordGame, sameName } from "@/lib/client/records";
import { CrewPicker } from "../crew/CrewPicker";
import { SaveToCrew } from "../crew/SaveToCrew";
import { PartyBanner } from "../party/PartyBanner";
import { PartyReturn } from "../party/PartyReturn";
import { CoinSwitch } from "../Coin";
import { ShowTabs } from "../shell/ShowTabs";
import { Tilt } from "../Tilt";
import { Icon, SUIT_ORDER, Suit, isRed, type SuitName } from "../Icon";

type Phase = "setup" | "picks" | "rules" | "play" | "end" | "library";

type Saved = {
  gameId: string;
  filter: DeckFilter;
  variations: string[];
  names: string[];
  scores: number[];
  hand: number;
  dealer: number;
};

const SAVE_KEY = "rulette-deck";

function readSave() {
  try {
    return window.localStorage.getItem(SAVE_KEY);
  } catch {
    return null;
  }
}

function clearSave() {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {}
}

function subscribeNothing() {
  return () => {};
}

function say(text: string) {
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    window.speechSynthesis.speak(utterance);
  } catch {}
}

function suitFor(index: number): SuitName {
  return SUIT_ORDER[index % SUIT_ORDER.length];
}

function entities(game: DeckGame, players: number) {
  return game.teams ? 2 : players;
}

function defaultNames(game: DeckGame, players: number) {
  return Array.from({ length: entities(game, players) }, (_, index) => (game.teams ? `Team ${index + 1}` : `Player ${index + 1}`));
}

function Velvet({ children, className = "", tabs = false }: { children: ReactNode; className?: string; tabs?: boolean }) {
  return (
    <main
      id="main"
      className={`velvet mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] text-ink ${
        tabs ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))]" : "pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      } ${className}`}
    >
      {children}
    </main>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <p className="text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-cobalt">{children}</p>;
}

function Pills<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-11 rounded-full px-4 font-bold transition ${
            value === option.value ? "bg-cobalt text-paper ring-2 ring-ink" : "bg-paper text-ink ring-2 ring-ink/70"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function BigButton({ children, onClick, ghost = false }: { children: ReactNode; onClick: () => void; ghost?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-14 w-full rounded-2xl px-5 font-serif text-xl font-extrabold transition active:translate-y-px ${
        ghost ? "border-2 border-ink bg-paper/60 text-ink active:bg-sun" : "print-button bg-cobalt text-paper"
      }`}
    >
      {children}
    </button>
  );
}

function Corner({ suit, small = false }: { suit: SuitName; small?: boolean }) {
  return <Suit suit={suit} size={small ? 16 : 26} className={isRed(suit) ? "text-suit-red" : "text-ink"} />;
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => (
        <span key={item} className="rounded-full bg-velvet/10 px-2.5 py-1 text-xs font-bold text-cobalt">
          {item}
        </span>
      ))}
    </div>
  );
}

function gameChips(game: DeckGame) {
  const players = game.players.min === game.players.max ? `${game.players.min} players` : `${game.players.min}–${game.players.max} players`;
  return [players, `~${game.minutes} min`, game.style, game.origin];
}

export default function DeckApp() {
  const [phase, setPhase] = useState<Phase>("setup");
  const [filter, setFilter] = useState<DeckFilter>({ players: 4, decks: 1, jokers: false, minutes: 20, vibe: "any" });
  const [offset, setOffset] = useState(0);
  const [game, setGame] = useState<DeckGame | null>(null);
  const [variations, setVariations] = useState<string[]>([]);
  const [names, setNames] = useState<string[]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [hand, setHand] = useState(1);
  const [dealer, setDealer] = useState(0);
  const [checking, setChecking] = useState(false);
  const [query, setQuery] = useState("");
  const [crewPicks, setCrewPicks] = useState<string[]>([]);
  const [rulo, setRulo] = useState("");
  const referee = useSettings().referee;
  const savedText = useSyncExternalStore(subscribeNothing, readSave, () => null);

  const saved = useMemo(() => {
    if (!savedText) return null;
    try {
      const data = JSON.parse(savedText) as Saved;
      const found = DECK_GAMES.find((item) => item.id === data.gameId);
      return found ? { ...data, game: found } : null;
    } catch {
      return null;
    }
  }, [savedText]);

  const ranked = useMemo(() => rankGames(filter), [filter]);
  const dealt = ranked.length ? Array.from({ length: Math.min(3, ranked.length) }, (_, index) => ranked[(offset + index) % ranked.length]) : [];

  const replayNow = useEffectEvent(() => resume());
  const partyNow = useEffectEvent((start: PartyStart) => {
    clearPartyStart();
    clearSave();
    const picks = start.players.slice(0, 10);
    setCrewPicks(picks);
    setNames([]);
    setGame(null);
    setPhase("setup");
    if (picks.length >= 2) update("players", picks.length);
  });

  useEffect(() => {
    const start = peekPartyStart("deck");
    if (!start) return;
    const timer = window.setTimeout(() => partyNow(start), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!takeReplay("deck")) return;
    const timer = window.setTimeout(replayNow, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase !== "play" || !game) return;
    const state: Saved = { gameId: game.id, filter, variations, names, scores, hand, dealer };
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
  }, [phase, game, filter, variations, names, scores, hand, dealer]);

  function update<K extends keyof DeckFilter>(key: K, value: DeckFilter[K]) {
    setFilter((current) => ({ ...current, [key]: value }));
    setOffset(0);
  }

  function open(chosen: DeckGame) {
    feel("place");
    setGame(chosen);
    setVariations([]);
    setPhase("rules");
    window.scrollTo({ top: 0 });
  }

  function start() {
    if (!game) return;
    const fresh = defaultNames(game, filter.players).map((name, index) => (game.teams ? name : (crewPicks[index] ?? name)));
    const playing = names.length === fresh.length && names.some((name) => !isPlaceholder(name)) ? names : fresh;
    setNames(playing);
    narrate(line(getSettings().referee, "start", { game: game.name, name: playing[1 % playing.length] }));
    setScores(fresh.map(() => 0));
    setHand(1);
    setDealer(0);
    setPhase("play");
    window.scrollTo({ top: 0 });
  }

  function narrate(text: string) {
    setRulo(text);
    if (getSettings().narrate) speakLocal(text);
  }

  function resume() {
    if (!saved) return;
    setRulo("");
    setGame(saved.game);
    setFilter(saved.filter);
    setVariations(saved.variations);
    setNames(saved.names);
    setScores(saved.scores);
    setHand(saved.hand);
    setDealer(saved.dealer);
    setPhase("play");
  }

  function toggleCrew(name: string) {
    const next = crewPicks.some((pick) => sameName(pick, name)) ? crewPicks.filter((pick) => !sameName(pick, name)) : [...crewPicks, name].slice(0, 10);
    setCrewPicks(next);
    setNames([]);
    if (next.length >= 2) update("players", next.length);
  }

  function winLine() {
    if (!game) return "";
    const best = game.lowestWins ? Math.min(...scores) : Math.max(...scores);
    const winners = names.filter((_, index) => scores[index] === best);
    const seed = scores.reduce((total, score) => total + Math.abs(score), names.join("").length);
    return winners.length > 1 ? line(referee, "tie", { names: joinNames(winners) }, seed) : line(referee, "win", { name: winners[0] ?? "" }, seed);
  }

  function finish() {
    if (game && scores.some((score) => score !== 0)) {
      const best = game.lowestWins ? Math.min(...scores) : Math.max(...scores);
      void recordGame({
        side: "deck",
        name: game.name,
        gameId: game.id,
        players: names,
        scores,
        winners: names.filter((_, index) => scores[index] === best),
        lowestWins: game.lowestWins,
        scoreUnit: game.scoreUnit,
        variations,
        filter,
      });
    }
    clearSave();
    setChecking(false);
    setPhase("end");
    feel("win");
    if (game && getSettings().narrate) speakLocal(winLine());
  }

  if (phase === "play" && game) {
    const active = game.variations.filter((variation) => variations.includes(variation.name));
    const lead = scores.length ? (game.lowestWins ? Math.min(...scores) : Math.max(...scores)) : 0;
    const soleLeader = scores.filter((value) => value === lead).length === 1;
    const results = query.trim()
      ? (() => {
          const words = query.toLowerCase().split(/\s+/).filter((word) => word.length > 2);
          const score = (text: string) => words.filter((word) => text.toLowerCase().includes(word)).length;
          return [
            ...game.faq.map((item) => ({ q: item.q, a: item.a, s: score(item.q + " " + item.a) })),
            ...[...game.deal, ...game.turn, game.scoring].map((line) => ({ q: "From the rules", a: line, s: score(line) })),
            ...active.map((variation) => ({ q: `Variation: ${variation.name}`, a: variation.rule, s: score(variation.name + " " + variation.rule) })),
          ]
            .filter((item) => item.s > 0)
            .sort((a, b) => b.s - a.s)
            .slice(0, 5);
        })()
      : game.faq.map((item) => ({ ...item, s: 0 }));
    return (
      <Velvet className="gap-4">
        <header className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Label>Hand {hand}</Label>
            <h1 className="line-clamp-2 font-serif text-3xl font-extrabold leading-tight">{game.name}</h1>
          </div>
          <button type="button" onClick={finish} className="min-h-11 shrink-0 rounded-full border-2 border-ink px-4 text-sm font-bold">
            End game
          </button>
        </header>

        {rulo ? <RuloSays text={rulo} tone="deck" size={58} /> : null}

        {active.length ? (
          <div className="flex flex-wrap gap-1.5">
            {active.map((variation) => (
              <span key={variation.name} className="rounded-full bg-cobalt/20 px-3 py-1 text-xs font-bold text-cobalt">
                {variation.name}
              </span>
            ))}
          </div>
        ) : null}

        <section aria-label="Scoreboard" className={`grid gap-2 ${names.length <= 2 ? "grid-cols-2" : names.length === 4 ? "grid-cols-2" : "grid-cols-3"}`}>
          {names.map((name, index) => (
            <div
              key={index}
              className={`playing-card relative rounded-2xl p-2.5 ${soleLeader && scores[index] === lead ? "card-inset" : ""}`}
            >
              <span className="absolute left-2 top-1.5">
                <Corner suit={suitFor(index)} small />
              </span>
              {!game.teams && dealer === index ? (
                <span className="absolute right-2 top-1.5 rounded-full bg-cobalt px-1.5 text-[10px] font-bold uppercase text-paper">Deals</span>
              ) : null}
              <input
                value={name}
                aria-label={`Name for ${name}`}
                onChange={(event) => setNames((current) => current.map((value, position) => (position === index ? event.target.value : value)))}
                maxLength={14}
                className="mt-4 w-full bg-transparent text-center font-serif text-base font-extrabold outline-none"
              />
              <p className="text-center font-serif text-5xl font-extrabold tabular-nums leading-none text-cobalt">{scores[index] ?? 0}</p>
              <p className="mt-0.5 text-center text-[10px] font-bold font-mono uppercase tracking-[0.06em] text-ink/50">{game.scoreUnit}</p>
              <div className={`mt-2 grid gap-1 ${game.scoreStep > 1 ? "grid-cols-3" : "grid-cols-2"}`}>
                <button
                  type="button"
                  aria-label={`Take one from ${name}`}
                  onClick={() => {
                    feel("down");
                    setScores((current) => current.map((value, position) => (position === index ? value - 1 : value)));
                  }}
                  className="h-10 rounded-xl bg-ink/10 font-bold"
                >
                  −
                </button>
                <button
                  type="button"
                  aria-label={`Give ${name} one`}
                  onClick={() => {
                    feel("up");
                    setScores((current) => current.map((value, position) => (position === index ? value + 1 : value)));
                  }}
                  className="h-10 rounded-xl bg-ink font-bold text-paper"
                >
                  +1
                </button>
                {game.scoreStep > 1 ? (
                  <button
                    type="button"
                    aria-label={`Give ${name} ${game.scoreStep}`}
                    onClick={() => {
                      feel("up");
                      setScores((current) => current.map((value, position) => (position === index ? value + game.scoreStep : value)));
                    }}
                    className="h-10 rounded-xl bg-sun font-bold text-ink ring-2 ring-ink"
                  >
                    +{game.scoreStep}
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </section>

        <p className="text-sm text-ink/70">
          {game.lowestWins ? "Lowest" : "Highest"} total wins. {game.scoring.split(". ")[0]}.
        </p>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setChecking(true);
              setQuery("");
            }}
            className="min-h-16 rounded-2xl border-2 border-ink font-serif text-lg font-extrabold"
          >
            Rule check
          </button>
          <button
            type="button"
            onClick={() => say([game.goal, ...game.turn].join(" "))}
            className="min-h-16 rounded-2xl border-2 border-ink font-serif text-lg font-extrabold"
          >
            Read rules
          </button>
        </div>

        <div className="mt-auto">
          <BigButton
            onClick={() => {
              feel("round");
              const ranked = names
                .map((name, index) => ({ name, score: scores[index] ?? 0 }))
                .sort((a, b) => (game.lowestWins ? a.score - b.score : b.score - a.score));
              const close = names.length > 1 && ranked[0].score !== 0 && Math.abs(ranked[0].score - ranked[1].score) <= 1;
              const nextDealer = (dealer + 1) % Math.max(1, names.length);
              narrate(
                close
                  ? line(referee, "close", { leader: ranked[0].name, chaser: ranked[1].name })
                  : line(referee, "round", { round: hand + 1, unit: "hand", name: names[(nextDealer + 1) % names.length] }),
              );
              setHand((value) => value + 1);
              setDealer(nextDealer);
              window.scrollTo({ top: 0 });
            }}
          >
            Next hand <Icon name="right" size={20} className="ml-1 -mt-1" />
          </BigButton>
        </div>

        {checking ? (
          <div className="fixed inset-0 z-50 flex flex-col justify-end bg-velvet-deep/80 backdrop-blur-sm" onClick={() => setChecking(false)}>
            <div
              role="dialog"
              aria-label="Rule check"
              onClick={(event) => event.stopPropagation()}
              className="sheet mx-auto max-h-[85dvh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-ivory px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 text-ink"
            >
              <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-ink/15" />
              <p className="font-serif text-2xl font-extrabold">Rule check</p>
              <p className="mb-3 text-sm text-ink/60">Type what you&apos;re arguing about. Answers come from the rules on this phone.</p>
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. can I pass, which card is highest"
                className="min-h-12 w-full rounded-xl bg-ink/5 px-4 outline-none ring-cobalt focus:ring-2"
              />
              <div className="mt-3 grid gap-2">
                {results.length ? (
                  results.map((item, index) => (
                    <div key={index} className="rounded-xl bg-velvet/5 p-3">
                      <p className="text-sm font-bold text-cobalt">{item.q}</p>
                      <p className="mt-0.5 text-[15px] leading-snug">{item.a}</p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl bg-velvet/5 p-3 text-[15px]">
                    Nothing in the rules covers that. Agree a house rule before the next hand, and stick to it.
                  </p>
                )}
              </div>
              <button type="button" onClick={() => setChecking(false)} className="mt-4 min-h-12 w-full rounded-full bg-cobalt font-bold text-paper">
                Back to the game
              </button>
            </div>
          </div>
        ) : null}
      </Velvet>
    );
  }

  if (phase === "end" && game) {
    const best = game.lowestWins ? Math.min(...scores) : Math.max(...scores);
    const winners = names.filter((_, index) => scores[index] === best);
    const order = names
      .map((name, index) => ({ name, score: scores[index] ?? 0 }))
      .sort((a, b) => (game.lowestWins ? a.score - b.score : b.score - a.score));
    return (
      <Velvet className="gap-5">
        <div className="flex justify-end">
          <CoinSwitch side="deck" />
        </div>
        <div className="pt-2 text-center">
          <div className="spin-y relative mx-auto mb-6 h-28 w-40">
            {(["spade", "heart", "diamond"] as SuitName[]).map((suit, index) => (
              <div
                key={suit}
                className="fan-card playing-card absolute left-1/2 top-0 grid h-28 w-20 place-items-center rounded-xl"
                style={{ transform: `translateX(-50%) rotate(${(index - 1) * 14}deg)`, transformOrigin: "50% 120%", animationDelay: `${index * 90}ms` }}
              >
                <Corner suit={suit} />
              </div>
            ))}
          </div>
          <Label>{game.name}</Label>
          <h1 className="mt-2 font-serif text-5xl font-extrabold leading-none text-cobalt">
            {winners.length > 1 ? "It's a tie!" : `${winners[0]} wins!`}
          </h1>
          {winners.length > 1 ? <p className="mt-2 text-lg text-ink/80">{winners.join(" & ")} share it.</p> : null}
        </div>
        <div className="flex flex-col items-center gap-2">
          <Rulo mood="celebrating" style={referee} size={92} />
          <p className="fade-up rounded-2xl bg-ivory px-4 py-2 text-center font-serif text-base font-extrabold text-ink">{winLine()}</p>
        </div>
        <ol className="grid gap-2">
          {order.map((entry, index) => (
            <li key={index} className="playing-card flex items-center justify-between rounded-2xl px-4 py-3">
              <span className="flex items-center gap-3">
                <Corner suit={suitFor(index)} small />
                <span className="font-serif text-lg font-extrabold">{entry.name}</span>
              </span>
              <span className="font-serif text-2xl font-extrabold tabular-nums text-cobalt">
                {entry.score} <span className="text-xs font-mono uppercase tracking-[0.06em] text-ink/50">{game.scoreUnit}</span>
              </span>
            </li>
          ))}
        </ol>
        <PartyReturn />
        <SaveToCrew names={names} tone="deck" />
        <div className="mt-auto grid gap-2">
          <BigButton onClick={start}>Play {game.name} again</BigButton>
          <BigButton
            ghost
            onClick={() => {
              feel("deal");
              setPhase("picks");
            }}
          >
            Pick another game
          </BigButton>
        </div>
      </Velvet>
    );
  }

  if (phase === "rules" && game) {
    return (
      <Velvet className="gap-4">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setPhase("picks")} className="min-h-11 text-sm font-bold text-ink/70">
            <Icon name="left" size={16} className="mr-1 -mt-0.5" />
            Games
          </button>
          <CoinSwitch side="deck" />
        </div>
        <article className="swing-in playing-card relative rounded-[26px] p-5 pt-10">
          <span className="absolute left-4 top-3">
            <Corner suit="spade" small />
          </span>
          <span className="absolute bottom-3 right-4 rotate-180">
            <Corner suit="heart" small />
          </span>
          <p className="text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-cobalt">{game.aka ?? game.style}</p>
          <h1 className="mt-1 font-serif text-4xl font-extrabold leading-none">{game.name}</h1>
          <p className="mt-2 text-[15px] leading-snug text-ink/75">{game.tagline}</p>
          <div className="mt-3">
            <Chips items={gameChips(game)} />
          </div>
          {game.needs ? (
            <p className="mt-3 rounded-xl bg-cobalt/20 px-3 py-2 text-sm font-semibold">You also need: {game.needs}</p>
          ) : null}
          <section className="mt-4 rounded-2xl bg-velvet/5 p-4">
            <h2 className="mb-2 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/60">Deal</h2>
            <ol className="grid gap-1.5 text-[15px] leading-snug">
              {game.deal.map((line, index) => (
                <li key={index} className="flex gap-2">
                  <span className="font-serif font-bold text-cobalt">{index + 1}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="mt-4">
            <h2 className="mb-1 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/60">Goal</h2>
            <p className="font-serif text-lg font-extrabold leading-snug">{game.goal}</p>
          </section>
          <section className="mt-4">
            <h2 className="mb-2 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/60">How to play</h2>
            <ol className="grid gap-2 text-[15px] leading-snug">
              {game.turn.map((line, index) => (
                <li key={index} className="flex gap-3">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-cobalt text-xs font-bold text-paper">{index + 1}</span>
                  <span>{line}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="mt-4 rounded-2xl border-2 border-ink bg-sun p-4 text-ink">
            <h2 className="mb-1 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-cobalt">Scoring</h2>
            <p className="text-[15px] leading-snug">{game.scoring}</p>
          </section>
          <section className="mt-4">
            <h2 className="mb-2 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/60">Variations · tap to add</h2>
            <div className="grid gap-2">
              {game.variations.map((variation) => {
                const on = variations.includes(variation.name);
                return (
                  <button
                    key={variation.name}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setVariations((current) => (on ? current.filter((name) => name !== variation.name) : [...current, variation.name]))}
                    className={`rounded-2xl p-3 text-left transition ${on ? "bg-cobalt text-paper" : "bg-ink/5"}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="font-serif text-lg font-extrabold">{variation.name}</span>
                      {variation.twist ? (
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold font-mono uppercase tracking-[0.06em] ${on ? "bg-cobalt text-paper" : "bg-cobalt/25 text-cobalt"}`}>
                          Rulette twist
                        </span>
                      ) : null}
                    </span>
                    <span className={`mt-0.5 block text-sm leading-snug ${on ? "text-ink/85" : "text-ink/70"}`}>{variation.rule}</span>
                  </button>
                );
              })}
            </div>
          </section>
          <p className="mt-4 text-sm italic text-ink/60">Tip: {game.tip}</p>
          <p className="mt-1 text-xs text-ink/45">House rules vary from table to table. Agree on anything unclear before you deal.</p>
        </article>
        <div className="grid gap-2">
          <BigButton onClick={start}>Deal and keep score</BigButton>
          <BigButton ghost onClick={() => say([game.name, game.goal, ...game.deal, ...game.turn, game.scoring].join(" "))}>
            Read the rules aloud
          </BigButton>
        </div>
      </Velvet>
    );
  }

  if (phase === "library") {
    return (
      <Velvet className="gap-4">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setPhase(game ? "picks" : "setup")} className="min-h-11 text-sm font-bold text-ink/70">
            <Icon name="left" size={16} className="mr-1 -mt-0.5" />
            Back
          </button>
          <CoinSwitch side="deck" />
        </div>
        <div>
          <Label>The library</Label>
          <h1 className="mt-1 font-serif text-4xl font-extrabold">All {DECK_GAMES.length} games</h1>
        </div>
        <ul className="grid gap-2">
          {DECK_GAMES.map((item, index) => (
            <li key={item.id}>
              <button type="button" onClick={() => open(item)} className="playing-card flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left">
                <Corner suit={suitFor(index)} />
                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-lg font-extrabold leading-tight">{item.name}</span>
                  <span className="block truncate text-sm text-ink/60">
                    {item.players.min === item.players.max ? item.players.min : `${item.players.min}–${item.players.max}`} players · {item.style}
                  </span>
                </span>
                <Icon name="right" size={18} className="text-cobalt" />
              </button>
            </li>
          ))}
        </ul>
      </Velvet>
    );
  }

  if (phase === "picks") {
    return (
      <Velvet className="gap-4">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setPhase("setup")} className="min-h-11 text-sm font-bold text-ink/70">
            <Icon name="left" size={16} className="mr-1 -mt-0.5" />
            Change table
          </button>
          <CoinSwitch side="deck" />
        </div>
        <div>
          <Label>
            {filter.players} players · {filter.decks} {filter.decks > 1 ? "decks" : "deck"}
          </Label>
          <h1 className="mt-1 font-serif text-4xl font-extrabold leading-none">Your hand of games</h1>
        </div>
        {dealt.length ? (
          <div className="grid gap-3">
            {dealt.map((item, index) => (
              <button
                key={item.id + offset}
                type="button"
                onClick={() => open(item)}
                style={{ animationDelay: `${index * 170}ms`, ["--deal-rot" as string]: `${[-14, 9, -6][index % 3]}deg` }}
                className={`deal-in playing-card relative overflow-hidden rounded-[24px] p-4 pl-12 text-left transition active:scale-[0.98] ${index === 1 ? "rotate-[0.8deg]" : "rotate-[-0.8deg]"}`}
              >
                <span className="absolute left-4 top-4 flex flex-col items-center">
                  <span className="font-serif text-xl font-bold leading-none">{item.name.charAt(0)}</span>
                  <Corner suit={suitFor(index + offset)} small />
                </span>
                <span className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-cobalt">
                    {item.vibe} · {item.style}
                  </span>
                </span>
                <span className="mt-1 block font-serif text-[28px] font-extrabold leading-none">{item.name}</span>
                {item.aka ? <span className="mt-1 block text-xs font-semibold text-ink/50">{item.aka}</span> : null}
                <span className="mt-2 block text-[15px] leading-snug text-ink/75">{item.tagline}</span>
                <span className="mt-3 block">
                  <Chips items={gameChips(item)} />
                </span>
                <span
                  aria-hidden
                  className="deal-back halftone pointer-events-none absolute inset-0 z-10 grid place-items-center bg-cobalt"
                  style={{ animationDelay: `${index * 170}ms` }}
                >
                  <span className="grid h-16 w-16 place-items-center rounded-full border-[3px] border-ink bg-paper font-serif text-3xl font-black text-ink">&#9824;</span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="playing-card rounded-2xl p-4">
            No game in the library fits that table. Try a second deck, or change the number of players.
          </p>
        )}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-2">
          <BigButton
            ghost
            onClick={() => {
              feel("deal");
              setOffset((value) => value + 3);
            }}
          >
            <Icon name="refresh" size={18} className="mr-1.5 -mt-1" />
            Deal again
          </BigButton>
          <BigButton ghost onClick={() => setPhase("library")}>
            All {DECK_GAMES.length}
          </BigButton>
        </div>
        <p className="text-center text-xs text-ink/50">{ranked.length} of {DECK_GAMES.length} games fit your table</p>
      </Velvet>
    );
  }

  return (
    <Velvet tabs className="gap-5">
      <ShowTabs side="deck" />
      <div className="flex min-h-11 items-center justify-between">
        <span className="font-serif text-2xl font-extrabold tracking-wide">Rulette · Deck</span>
        <Link
          href="/settings"
          aria-label="Settings"
          className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink text-ink active:bg-ink/10"
        >
          <Icon name="gear" size={20} />
        </Link>
      </div>
      <Tilt className="mx-auto mt-2 h-36 w-56" rest={18} strength={22}>
        <div className="preserve-3d relative h-36 w-56">
        {(["club", "spade", "heart", "diamond"] as SuitName[]).map((suit, index) => (
          <div
            key={suit}
            className="fan-card playing-card absolute left-1/2 top-0 grid h-32 w-24 place-items-center rounded-2xl"
            style={{ transform: `translateX(-50%) translateZ(${index * 14}px) rotate(${(index - 1.5) * 13}deg)`, transformOrigin: "50% 130%", animationDelay: `${index * 80}ms` }}
          >
            <span className="absolute left-2 top-1.5">
              <Corner suit={suit} small />
            </span>
            <Corner suit={suit} />
          </div>
        ))}
        </div>
      </Tilt>
      <PartyBanner />
      <div>
        <h1 className="font-serif text-[44px] font-extrabold leading-[0.95]">
          Got a deck?
          <br />
          <span className="text-cobalt">We&apos;ve got the game.</span>
        </h1>
        <p className="mt-3 text-lg leading-snug text-ink/80">Tell Rulette who&apos;s playing. It deals you the right card games, with every rule.</p>
      </div>
      {saved ? (
        <button type="button" onClick={resume} className="playing-card flex min-h-16 items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left">
          <span className="min-w-0">
            <span className="block text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-cobalt">Game in progress</span>
            <span className="block truncate font-serif text-lg font-extrabold">
              {saved.game.name} · Hand {saved.hand}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-cobalt px-4 py-2 font-bold text-paper">Resume</span>
        </button>
      ) : null}
      <section className="grid gap-4">
        <CrewPicker selected={crewPicks} onToggle={toggleCrew} tone="deck" />
        <RefereePicker tone="deck" />
        <div>
          <Label>Players</Label>
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              aria-label="Fewer players"
              onClick={() => update("players", Math.max(2, filter.players - 1))}
              className="grid h-12 w-12 place-items-center rounded-full bg-paper text-2xl font-bold ring-2 ring-ink"
            >
              −
            </button>
            <span className="w-14 text-center font-serif text-5xl font-extrabold tabular-nums">{filter.players}</span>
            <button
              type="button"
              aria-label="More players"
              onClick={() => update("players", Math.min(10, filter.players + 1))}
              className="grid h-12 w-12 place-items-center rounded-full bg-ink text-2xl font-bold text-paper"
            >
              +
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Decks</Label>
            <div className="mt-2">
              <Pills<1 | 2> value={filter.decks} onChange={(value) => update("decks", value)} options={[{ value: 1, label: "1" }, { value: 2, label: "2" }]} />
            </div>
          </div>
          <div>
            <Label>Jokers</Label>
            <div className="mt-2">
              <Pills<string>
                value={filter.jokers ? "yes" : "no"}
                onChange={(value) => update("jokers", value === "yes")}
                options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]}
              />
            </div>
          </div>
        </div>
        <div>
          <Label>Time</Label>
          <div className="mt-2">
            <Pills<10 | 20 | 40>
              value={filter.minutes}
              onChange={(value) => update("minutes", value)}
              options={[{ value: 10, label: "10 min" }, { value: 20, label: "20 min" }, { value: 40, label: "40+ min" }]}
            />
          </div>
        </div>
        <div>
          <Label>Vibe</Label>
          <div className="mt-2">
            <Pills<Vibe | "any">
              value={filter.vibe}
              onChange={(value) => update("vibe", value)}
              options={[
                { value: "any", label: "Surprise me" },
                { value: "party", label: "Party" },
                { value: "strategy", label: "Strategy" },
                { value: "classic", label: "Classic" },
              ]}
            />
          </div>
        </div>
      </section>
      <div className="mt-auto grid gap-2 pt-2">
        <BigButton
          onClick={() => {
            feel("deal");
            setPhase("picks");
          }}
        >
          Deal me three games
        </BigButton>
        <button type="button" onClick={() => setPhase("library")} className="min-h-11 text-sm font-bold text-ink/70 underline underline-offset-4">
          Browse all {DECK_GAMES.length} games
        </button>
      </div>
      <p className="text-center text-xs text-ink/45">Works offline · no AI needed on this side</p>
    </Velvet>
  );
}
