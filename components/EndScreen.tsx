"use client";

import { useEffect, useState, type ReactNode } from "react";
import { playUrl, rankPlayers, renderGameCard, winnersOf } from "@/lib/client/gameCard";
import type { Game } from "@/lib/types";
import { Button, Eyebrow, Screen } from "./ui";
import { Icon } from "./Icon";

type Props = {
  game: Game;
  players: string[];
  scores: number[];
  photo: string | null;
  menu: ReactNode;
  extra?: ReactNode;
  host?: ReactNode;
  onRemix: () => void;
  onNewTable: () => void;
};

const CONFETTI = Array.from({ length: 28 }, (_, index) => ({
  left: (index * 37) % 100,
  drift: ((index * 53) % 120) - 60,
  delay: ((index * 17) % 10) / 10,
  fall: 2.4 + ((index * 29) % 14) / 10,
  color: ["#ffd23f", "#d9361f", "#2c56d6", "#1e1b18", "#f8f3e8"][index % 5],
  wide: index % 3 === 0,
}));

export function EndScreen({ game, players, scores, photo, menu, extra, host, onRemix, onNewTable }: Props) {
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [cardError, setCardError] = useState(false);
  const winners = winnersOf(players, scores, game.lowestWins);
  const ranked = rankPlayers(players, scores, game.lowestWins);

  useEffect(() => {
    let url = "";
    let cancelled = false;
    renderGameCard({ game, players, scores, photo, url: playUrl() })
      .then((blob) => {
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setCard({ blob, url });
      })
      .catch(() => {
        if (!cancelled) setCardError(true);
      });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [game, players, scores, photo]);

  async function share() {
    if (!card) return;
    const file = new File([card.blob], `${game.name.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.png`, { type: "image/png" });
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: game.name, text: `We just played ${game.name}, invented by Rulette.` }).catch(() => undefined);
      return;
    }
    const link = document.createElement("a");
    link.href = card.url;
    link.download = file.name;
    link.click();
  }

  return (
    <Screen className="gap-5">
      <Confetti />
      <div className="flex justify-end">{menu}</div>
      <div className="text-center">
        {host ?? (
          <div aria-hidden className="spin-y mx-auto mb-2 grid h-20 w-20 place-items-center rounded-full bg-sun/20 text-riso">
            <Icon name="trophy" size={44} strokeWidth={1.8} />
          </div>
        )}
        <Eyebrow>{game.name}</Eyebrow>
        <h1 className="pop mt-2 font-display text-5xl font-extrabold leading-none tracking-tight text-riso">
          {winners.length > 1 ? "It's a tie!" : `${winners[0]} wins!`}
        </h1>
        {winners.length > 1 ? <p className="mt-2 text-lg">{winners.join(" & ")} share the crown.</p> : null}
        {game.lowestWins ? <p className="mt-2 text-sm text-ink/70">Fewest {game.scoreUnit} wins.</p> : null}
      </div>

      <ol className="space-y-2">
        {ranked.map((entry, index) => (
          <li key={entry.player + index} className="flex items-center justify-between rounded-2xl bg-paper px-4 py-3 ring-2 ring-ink">
            <span className="font-display text-lg font-bold">
              <span className="mr-3 text-ink/50">{index + 1}</span>
              {entry.player}
            </span>
            <span className="font-display text-2xl font-extrabold tabular-nums text-riso">
              {entry.score} <span className="text-sm font-bold text-ink/70">{game.scoreUnit}</span>
            </span>
          </li>
        ))}
      </ol>

      {extra}

      <div className="card-shadow overflow-hidden rounded-3xl bg-felt-deep">
        {card ? (
          <img src={card.url} alt={`Game card for ${game.name}`} className="w-full" />
        ) : (
          <div className="grid aspect-[9/16] place-items-center text-sm text-ink/60">
            {cardError ? "Could not draw the game card." : "Drawing your game card…"}
          </div>
        )}
      </div>

      <div className="grid gap-3">
        <Button onClick={share} disabled={!card}>
          Share the game card
        </Button>
        <div className="grid grid-cols-2 gap-3">
          <Button variant="ghost" onClick={onRemix}>
            Play another
          </Button>
          <Button variant="ghost" onClick={onNewTable}>
            New table
          </Button>
        </div>
      </div>
    </Screen>
  );
}

export function Confetti() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      {CONFETTI.map((piece, index) => (
        <span
          key={index}
          className="confetti absolute top-0 rounded-sm"
          style={{
            left: `${piece.left}%`,
            width: piece.wide ? 12 : 7,
            height: piece.wide ? 7 : 12,
            background: piece.color,
            ["--drift" as string]: `${piece.drift}px`,
            ["--delay" as string]: `${piece.delay}s`,
            ["--fall" as string]: `${piece.fall}s`,
          }}
        />
      ))}
    </div>
  );
}
