"use client";

import { useEffect, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import type { Exchange, Game, Twist } from "@/lib/types";
import { Button, Screen } from "./ui";

type Props = {
  game: Game;
  players: string[];
  scores: number[];
  round: number;
  turn: number;
  activeTwist: Twist | null;
  twistReveal: Twist | null;
  lastExchange: Exchange | null;
  lastConfident: boolean;
  thinking: boolean;
  recording: boolean;
  demo: boolean;
  onScore: (index: number, delta: number) => void;
  onHoldStart: () => void;
  onHoldEnd: () => void;
  onSnap: (file: File) => void;
  onType: (question: string) => void;
  onNextTurn: () => void;
  onNextRound: () => void;
  onEnd: () => void;
  onShowRules: () => void;
  onDismissTwist: () => void;
  onRepeat: () => void;
  menu: ReactNode;
};

export function PlayScreen(props: Props) {
  const { game, players, scores, round, turn } = props;
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const lastRound = round >= game.rounds;
  const few = players.length <= 2;
  const many = !few;
  const columns = players.length === 4 ? "grid-cols-2" : few ? "grid-cols-2" : "grid-cols-3";

  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    if ("wakeLock" in navigator) {
      navigator.wakeLock
        .request("screen")
        .then((sentinel) => {
          lock = sentinel;
        })
        .catch(() => undefined);
    }
    return () => {
      lock?.release().catch(() => undefined);
    };
  }, []);

  function submit(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;
    props.onType(question);
    setDraft("");
    setTyping(false);
  }

  function down(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    props.onHoldStart();
  }

  return (
    <Screen className="gap-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold">
            Round {round} of {game.rounds}
          </p>
          <h1 className="line-clamp-2 font-display text-2xl font-extrabold leading-tight tracking-tight">{game.name}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={props.onShowRules}
            className="min-h-11 rounded-full border-2 border-cream/30 px-4 text-sm font-bold"
          >
            Rules
          </button>
          {props.menu}
        </div>
      </header>

      <section aria-label="Scoreboard" className={`grid gap-2 ${columns}`}>
        {players.map((player, index) => (
          <div
            key={player + index}
            className={`rounded-3xl bg-felt-light/70 transition ${few ? "p-3" : "p-2"} ${index === turn ? "ring-2 ring-gold" : "ring-1 ring-cream/10"}`}
          >
            <p className={`truncate text-center font-display font-bold ${many ? "text-sm" : "text-lg"}`}>{player}</p>
            <p
              className={`text-center font-display font-extrabold tabular-nums leading-none text-gold ${few ? "text-6xl" : many ? "text-4xl" : "text-5xl"}`}
            >
              {scores[index] ?? 0}
            </p>
            {many ? null : (
              <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-cream/70">{game.scoreUnit}</p>
            )}
            <div className={`grid grid-cols-2 ${many ? "mt-1 gap-1" : "mt-2 gap-2"}`}>
              <button
                type="button"
                aria-label={`Take one ${game.scoreUnit} from ${player}`}
                onClick={() => props.onScore(index, -1)}
                className="h-11 rounded-full bg-felt-deep/60 font-display text-2xl font-bold active:bg-felt-deep"
              >
                −
              </button>
              <button
                type="button"
                aria-label={`Give ${player} one ${game.scoreUnit}`}
                onClick={() => props.onScore(index, 1)}
                className="h-11 rounded-full bg-cream font-display text-2xl font-bold text-ink active:scale-95"
              >
                +
              </button>
            </div>
          </div>
        ))}
      </section>

      <section aria-live="polite" className="card-shadow min-h-28 rounded-3xl bg-paper p-4 text-ink">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-felt">
          {props.thinking ? "Referee is thinking…" : "Referee"}
        </p>
        {props.thinking ? (
          <div className="mt-2 space-y-2">
            {props.lastExchange?.q ? <p className="text-sm text-ink/60">“{props.lastExchange.q}”</p> : null}
            <div className="shimmer h-5 w-full rounded" />
            <div className="shimmer h-5 w-2/3 rounded" />
          </div>
        ) : props.lastExchange ? (
          <div className="mt-1">
            <p className="text-sm text-ink/60">“{props.lastExchange.q}”</p>
            <p className="mt-1 font-display text-[22px] font-bold leading-snug tracking-tight">{props.lastExchange.a}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {props.demo ? (
                <span className="rounded-full bg-felt/10 px-2 py-0.5 text-xs font-bold text-felt">Sample answer · demo mode</span>
              ) : null}
              {!props.lastConfident ? (
                <span className="rounded-full bg-gold/30 px-2 py-0.5 text-xs font-bold">Too close to call</span>
              ) : null}
              <button type="button" onClick={props.onRepeat} className="text-xs font-bold text-felt underline underline-offset-4">
                Say it again
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-1 text-[15px] leading-snug text-ink/70">
            Hold the mic and ask anything about the rules. For close calls, tap Snap to settle and photograph the table.
          </p>
        )}
      </section>

      <section aria-label="Turn and twist" className="flex flex-1 flex-col justify-center gap-3 py-2">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">Whose turn</p>
            <p className="truncate font-display text-4xl font-extrabold leading-tight tracking-tight">
              {players[turn] ?? players[0]}
            </p>
          </div>
          <button
            type="button"
            onClick={props.onNextTurn}
            className="min-h-12 shrink-0 rounded-full bg-cream px-5 font-display text-base font-bold text-ink"
          >
            Next player →
          </button>
        </div>
        {props.activeTwist ? (
          <div className="rounded-2xl bg-ember px-4 py-3 text-paper">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]">Twist this round · {props.activeTwist.title}</p>
            <p className="mt-0.5 text-[17px] font-semibold leading-snug">{props.activeTwist.effect}</p>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-cream/20 px-4 py-3 text-cream/70">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em]">No twist this round</p>
            <p className="mt-0.5 text-[15px] leading-snug">
              {round < game.rounds && game.twists.length >= round ? "A twist card arrives next round." : "Play it straight."}
            </p>
          </div>
        )}
      </section>

      <section className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <label className="flex min-h-14 cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-cream/30 px-2 py-2 text-center text-sm font-bold">
          <span aria-hidden className="text-xl">◎</span>
          Snap to settle
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            disabled={props.thinking}
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) props.onSnap(file);
            }}
          />
        </label>
        <button
          type="button"
          onPointerDown={down}
          onPointerUp={props.onHoldEnd}
          onPointerCancel={props.onHoldEnd}
          onContextMenu={(event) => event.preventDefault()}
          disabled={props.thinking}
          aria-label="Hold to ask the referee"
          className={`grid h-28 w-28 touch-none select-none place-items-center rounded-full font-display text-[13px] font-extrabold uppercase tracking-wide transition disabled:opacity-50 ${
            props.recording ? "listening scale-105 bg-gold text-ink" : "bg-cream text-ink card-shadow"
          }`}
        >
          <span className="pointer-events-none flex flex-col items-center gap-1">
            <span aria-hidden className="text-3xl leading-none">●</span>
            {props.recording ? "Listening" : "Hold to ask"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => setTyping((value) => !value)}
          className="flex min-h-14 flex-col items-center justify-center rounded-3xl border-2 border-cream/30 px-2 py-2 text-sm font-bold"
        >
          <span aria-hidden className="text-xl">⌨</span>
          Type instead
        </button>
      </section>

      {typing ? (
        <form onSubmit={submit} className="flex gap-2">
          <input
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Can I go again if I miss?"
            className="min-h-12 flex-1 rounded-full bg-paper px-4 text-ink outline-none ring-gold focus:ring-2"
          />
          <Button type="submit" className="min-h-12 px-5 text-base">
            Ask
          </Button>
        </form>
      ) : null}

      <div className="flex items-center gap-3">
        <Button onClick={props.onNextRound} className="flex-1">
          {lastRound ? "Finish the game" : "Next round"}
        </Button>
        <button type="button" onClick={props.onEnd} className="px-2 text-sm font-bold text-cream/70 underline underline-offset-4">
          End now
        </button>
      </div>

      {props.recording ? (
        <div className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-felt-deep/85 backdrop-blur-sm">
          <div className="listening grid h-40 w-40 place-items-center rounded-full bg-gold text-ink">
            <span aria-hidden className="text-5xl">●</span>
          </div>
          <div className="text-center">
            <p className="font-display text-4xl font-extrabold">Listening…</p>
            <p className="mt-2 text-lg text-cream/75">Ask your question, then let go to send.</p>
          </div>
        </div>
      ) : null}

      {props.twistReveal ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-felt-deep/85 p-6 backdrop-blur-sm">
          <div className="deal card-shadow w-full max-w-sm rotate-[-2deg] rounded-[28px] bg-ember p-6 text-paper">
            <p className="text-xs font-bold uppercase tracking-[0.25em]">Twist card · Round {round}</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-none">{props.twistReveal.title}</h2>
            <p className="mt-3 text-lg leading-snug">{props.twistReveal.effect}</p>
            <Button variant="paper" onClick={props.onDismissTwist} className="mt-6 w-full">
              Got it
            </Button>
          </div>
        </div>
      ) : null}
    </Screen>
  );
}
