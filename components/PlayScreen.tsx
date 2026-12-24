"use client";

import { useEffect, useRef, useState, type FormEvent, type PointerEvent, type ReactNode } from "react";
import type { Exchange, Game, Twist } from "@/lib/types";
import { Button, Screen } from "./ui";
import { useSettings } from "@/lib/client/settings";
import { Icon } from "./Icon";
import { Rulo } from "./Rulo";

type Props = {
  game: Game;
  players: string[];
  scores: number[];
  scored: boolean;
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
  onOpenType: () => void;
  onNextTurn: () => void;
  onNextRound: () => void;
  onEnd: () => void;
  onShowRules: () => void;
  onDismissTwist: () => void;
  onRepeat: () => void;
  menu: ReactNode;
};

export function PlayScreen(props: Props) {
  const referee = useSettings().referee;
  const { game, players, scores, round, turn } = props;
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const [checking, setChecking] = useState(false);
  const lastRound = round >= game.rounds;
  const few = players.length <= 2;
  const wide = players.length <= 2 || players.length === 4;
  const columns = wide ? "grid-cols-2 gap-2" : "grid-cols-3 gap-1";
  const bar = useRef<HTMLDivElement>(null);
  const [barHeight, setBarHeight] = useState(180);

  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setBarHeight(element.offsetHeight));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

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

  function advance() {
    if (props.scored) props.onNextRound();
    else setChecking(true);
  }

  function confirmRound() {
    setChecking(false);
    props.onNextRound();
  }

  function down(event: PointerEvent<HTMLButtonElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    props.onHoldStart();
  }

  return (
    <Screen className="gap-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold font-mono uppercase tracking-[0.06em] text-riso">
            Round {round} of {game.rounds}
          </p>
          <h1 className="line-clamp-2 font-display text-2xl font-extrabold leading-tight tracking-tight">{game.name}</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={props.onShowRules}
            className="min-h-11 rounded-full border-2 border-ink px-4 text-sm font-bold"
          >
            Rules
          </button>
          {props.menu}
        </div>
      </header>

      <section aria-label="Scoreboard" className={`grid ${columns}`}>
        {players.map((player, index) => {
          const minus = (
            <button
              type="button"
              aria-label={`Take one ${game.scoreUnit} from ${player}`}
              onClick={() => props.onScore(index, -1)}
              className="h-11 w-full min-w-0 rounded-full bg-paper font-display text-2xl font-bold ring-2 ring-ink active:bg-sun"
            >
              −
            </button>
          );
          const plus = (
            <button
              type="button"
              aria-label={`Give ${player} one ${game.scoreUnit}`}
              onClick={() => props.onScore(index, 1)}
              className="h-11 w-full min-w-0 rounded-full bg-ink font-display text-2xl font-bold text-paper active:scale-95"
            >
              +
            </button>
          );
          const score = (
            <p
              className={`relative mt-1 text-center font-display font-extrabold tabular-nums leading-none text-riso ${
                few ? "text-6xl" : wide ? "text-5xl" : "text-4xl"
              }`}
            >
              <FlapNumber value={scores[index] ?? 0} />
            </p>
          );
          return (
            <div
              key={player + index}
              className={`min-w-0 rounded-3xl transition ${wide ? "p-2.5" : "p-1.5"} ${
                index === turn ? "bg-sun ring-2 ring-ink shadow-[4px_4px_0_var(--accent)]" : "bg-paper ring-2 ring-ink shadow-[4px_4px_0_var(--accent)]"
              }`}
            >
              <p
                className={`truncate text-center font-display font-extrabold text-ink ${
                  wide ? (player.length > 11 ? "text-lg" : "text-xl") : player.length > 8 ? "text-sm" : "text-base"
                }`}
              >
                {player}
              </p>
              {score}
              <div className={`mt-2 grid grid-cols-2 ${wide ? "gap-2" : "gap-1"}`}>
                {minus}
                {plus}
              </div>
              {few ? (
                <p className="mt-1 text-center text-xs font-bold font-mono uppercase tracking-[0.06em] text-ink/80">{game.scoreUnit}</p>
              ) : null}
            </div>
          );
        })}
      </section>

      <section aria-live="polite" className="card-shadow relative min-h-28 rounded-3xl bg-paper p-4 pr-20 text-ink">
        <span className="absolute -top-3 right-2">
          <Rulo
            key={props.thinking ? "thinking" : props.lastExchange?.a ?? "idle"}
            mood={props.thinking ? "thinking" : props.lastExchange?.a ? "ruling" : "idle"}
            style={referee}
            size={68}
          />
        </span>
        <p className="text-xs font-bold font-mono uppercase tracking-[0.06em] text-riso">
          {props.thinking ? "Rulo is thinking…" : "Rulo, your referee"}
        </p>
        {props.thinking ? (
          <div className="mt-2 space-y-2">
            {props.lastExchange?.q ? <p className="text-sm text-ink/60">“{props.lastExchange.q}”</p> : null}
            <div className="shimmer h-5 w-full rounded" />
            <div className="shimmer h-5 w-2/3 rounded" />
          </div>
        ) : props.lastExchange ? (
          <div className="mt-1">
            <p className="text-base text-ink/70">“{props.lastExchange.q}”</p>
            <p className="mt-1 font-display text-[26px] font-extrabold leading-[1.2] tracking-tight text-ink">{props.lastExchange.a}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              {props.demo ? (
                <span className="rounded-full bg-felt/10 px-2 py-0.5 text-xs font-bold text-riso">Sample answer · demo mode</span>
              ) : null}
              {!props.lastConfident ? (
                <span className="rounded-full bg-sun/30 px-2 py-0.5 text-xs font-bold">Too close to call</span>
              ) : null}
              <button type="button" onClick={props.onRepeat} className="text-xs font-bold text-riso underline underline-offset-4">
                Say it again
              </button>
            </div>
          </div>
        ) : (
          <p className="mt-1 text-[17px] leading-snug text-ink/80">
            Hold the mic and ask anything about the rules. For close calls, tap Snap to settle and photograph the table.
          </p>
        )}
      </section>

      <section aria-label="Turn and twist" className="flex flex-1 flex-col justify-center gap-3 py-2">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold font-mono uppercase tracking-[0.06em] text-riso">Whose turn</p>
            <p
              className={`truncate font-display font-extrabold leading-tight tracking-tight text-ink ${
                (players[turn] ?? players[0]).length > 7 ? "text-4xl" : "text-5xl"
              }`}
            >
              {players[turn] ?? players[0]}
            </p>
          </div>
          <button
            type="button"
            onClick={props.onNextTurn}
            aria-label="Next player"
            className="min-h-12 shrink-0 rounded-full bg-ink px-5 font-display text-lg font-bold text-paper"
          >
            Next <Icon name="right" size={18} className="ml-1" />
          </button>
        </div>
        {props.activeTwist ? (
          <div className="rounded-2xl bg-ember px-4 py-3 text-paper">
            <p className="text-xs font-bold font-mono uppercase tracking-[0.06em]">Twist this round · {props.activeTwist.title}</p>
            <p className="mt-0.5 text-xl font-bold leading-snug">{props.activeTwist.effect}</p>
          </div>
        ) : (
          <div className="rounded-2xl border-2 border-dashed border-ink/50 px-4 py-3 text-ink/85">
            <p className="text-xs font-bold font-mono uppercase tracking-[0.06em]">No twist this round</p>
            <p className="mt-0.5 text-base leading-snug">
              {round < game.rounds && game.twists.length >= round ? "A twist card arrives next round." : "Play it straight."}
            </p>
          </div>
        )}
      </section>

      <div className="flex items-center gap-3">
        <Button onClick={advance} className="flex-1">
          {lastRound ? "Finish the game" : "Next round"}
        </Button>
        <button type="button" onClick={props.onEnd} className="min-h-11 px-2 text-sm font-bold text-ink/75 underline underline-offset-4">
          End now
        </button>
      </div>

      <div aria-hidden className="shrink-0" style={{ height: barHeight }} />

      <div
        ref={bar}
        className="fixed inset-x-0 bottom-0 z-20 mx-auto grid w-full max-w-md gap-3 border-t-2 border-ink bg-paper/95 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur"
      >
        <section className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3">
          <label className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1 whitespace-nowrap rounded-3xl border-2 border-ink px-2 py-2 text-center text-base font-bold leading-tight">
            <Icon name="scan" size={22} />
            Snap
            <input
              aria-label="Snap to settle"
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
            className={`grid h-28 w-28 touch-none select-none place-items-center rounded-full font-display text-[13px] font-extrabold font-mono uppercase tracking-[0.06em] transition disabled:opacity-50 ${
              props.recording ? "listening scale-105 bg-riso text-paper print-box" : "bg-sun text-ink print-box"
            }`}
          >
            <span className="pointer-events-none flex flex-col items-center gap-1">
              <Icon name="mic" size={28} />
              {props.recording ? "Listening" : "Hold to ask"}
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (!typing) props.onOpenType();
              setTyping(!typing);
            }}
            aria-label="Type instead"
            className="flex min-h-16 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-3xl border-2 border-ink px-2 py-2 text-base font-bold leading-tight"
          >
            <Icon name="keyboard" size={22} />
            Type
          </button>
        </section>

        {typing ? (
          <form onSubmit={submit} className="flex gap-2">
            <input
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder="Can I go again if I miss?"
              className="min-h-12 flex-1 rounded-full bg-paper px-4 text-ink outline-none ring-riso focus:ring-2"
            />
            <Button type="submit" className="min-h-12 px-5 text-base">
              Ask
            </Button>
          </form>
        ) : null}
      </div>

      {props.recording ? (
        <div className="pointer-events-none fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 bg-felt-deep/85 backdrop-blur-sm">
          <Rulo mood="listening" style={referee} size={170} />
          <div className="text-center">
            <p className="font-display text-4xl font-extrabold">Listening…</p>
            <p className="mt-2 text-lg text-ink/75">Ask your question, then let go to send.</p>
          </div>
        </div>
      ) : null}

      {checking ? (
        <div role="dialog" aria-modal="true" aria-labelledby="score-check" className="fixed inset-0 z-50 grid place-items-center bg-felt-deep/85 p-5 backdrop-blur-sm">
          <div className="fade-up card-shadow max-h-full w-full max-w-sm overflow-y-auto rounded-[28px] border-2 border-ink bg-paper p-5 text-ink">
            <p className="text-xs font-bold font-mono uppercase tracking-[0.06em] text-riso">Round {round} of {game.rounds}</p>
            <h2 id="score-check" className="mt-1 font-display text-3xl font-extrabold leading-none">Who scored this round?</h2>
            <p className="mt-2 text-base leading-snug text-ink/75">
              Tap + for every point won this round. If someone lost a point, tap − for them.
            </p>
            <ul className="mt-4 grid gap-2">
              {players.map((player, index) => (
                <li key={index} className="flex items-center gap-2 rounded-2xl border-2 border-ink py-2 pl-4 pr-2">
                  <span className="min-w-0 flex-1 truncate font-display text-lg font-bold">{player}</span>
                  <button
                    type="button"
                    aria-label={`Take one ${game.scoreUnit} from ${player}`}
                    onClick={() => props.onScore(index, -1)}
                    className="h-11 w-11 shrink-0 rounded-full bg-paper font-display text-2xl font-bold ring-2 ring-inset ring-ink active:bg-sun"
                  >
                    −
                  </button>
                  <span aria-live="polite" className="w-9 text-center font-display text-2xl font-black text-riso">
                    {scores[index] ?? 0}
                  </span>
                  <button
                    type="button"
                    aria-label={`Give ${player} one ${game.scoreUnit}`}
                    onClick={() => props.onScore(index, 1)}
                    className="h-11 w-11 shrink-0 rounded-full bg-ink font-display text-2xl font-bold text-paper active:scale-95"
                  >
                    +
                  </button>
                </li>
              ))}
            </ul>
            <Button autoFocus onClick={confirmRound} className="mt-4 w-full">
              {props.scored ? (lastRound ? "Finish the game" : "Next round") : "Nobody scored"}
            </Button>
            <button type="button" onClick={() => setChecking(false)} className="mt-1 min-h-11 w-full text-sm font-bold text-ink/75 underline underline-offset-4">
              Keep playing this round
            </button>
          </div>
        </div>
      ) : null}

      {props.twistReveal ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-felt-deep/85 p-6 backdrop-blur-sm">
          <div className="twist-in card-shadow relative w-full max-w-sm overflow-hidden rounded-[28px] bg-ember p-6 text-paper">
            <p className="text-xs font-bold font-mono uppercase tracking-[0.06em]">Twist card · Round {round}</p>
            <h2 className="mt-2 font-display text-4xl font-extrabold leading-none">{props.twistReveal.title}</h2>
            <p className="mt-3 text-lg leading-snug">{props.twistReveal.effect}</p>
            <Button variant="paper" onClick={props.onDismissTwist} className="mt-6 w-full">
              Got it
            </Button>
            <span aria-hidden className="twist-back halftone pointer-events-none absolute inset-0 z-10 grid place-items-center bg-riso">
              <span className="rounded-xl border-[3px] border-ink bg-paper px-4 py-2 font-display text-3xl font-black text-ink">TWIST</span>
            </span>
          </div>
        </div>
      ) : null}
    </Screen>
  );
}

export function FlapNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const [delta, setDelta] = useState<{ amount: number; id: number } | null>(null);
  if (value !== shown) {
    setDelta({ amount: value - shown, id: (delta?.id ?? 0) + 1 });
    setShown(value);
  }
  return (
    <>
      <span key={shown} className={delta ? "flap" : undefined}>
        {shown}
      </span>
      {delta ? (
        <span
          key={`splat-${delta.id}`}
          aria-hidden
          className={`splat pointer-events-none absolute left-1/2 top-0 grid min-w-11 place-items-center rounded-[46%_54%_40%_60%/55%_45%_55%_45%] border-2 border-ink px-2 py-1 font-display text-lg font-black ${
            delta.amount > 0 ? "bg-riso text-paper" : "bg-paper text-ink"
          }`}
        >
          {delta.amount > 0 ? `+${delta.amount}` : delta.amount}
        </span>
      ) : null}
    </>
  );
}
