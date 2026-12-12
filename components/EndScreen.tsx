"use client";

import { useEffect, useState } from "react";
import { renderGameCard, winnersOf } from "@/lib/client/gameCard";
import type { Game } from "@/lib/types";
import { Button, Eyebrow, Screen } from "./ui";

type Props = {
  game: Game;
  players: string[];
  scores: number[];
  photo: string | null;
  onRemix: () => void;
  onNewTable: () => void;
};

export function EndScreen({ game, players, scores, photo, onRemix, onNewTable }: Props) {
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [cardError, setCardError] = useState(false);
  const winners = winnersOf(players, scores);
  const ranked = players
    .map((player, index) => ({ player, score: scores[index] ?? 0 }))
    .sort((a, b) => b.score - a.score);

  useEffect(() => {
    let url = "";
    let cancelled = false;
    renderGameCard({ game, players, scores, photo, url: window.location.origin })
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
      await navigator.share({ files: [file], title: game.name, text: `We just played ${game.name}, invented by Table Master.` }).catch(() => undefined);
      return;
    }
    const link = document.createElement("a");
    link.href = card.url;
    link.download = file.name;
    link.click();
  }

  return (
    <Screen className="gap-5">
      <div className="pt-2 text-center">
        <Eyebrow>{game.name}</Eyebrow>
        <h1 className="mt-2 font-display text-5xl font-extrabold leading-none tracking-tight text-gold">
          {winners.length > 1 ? "It's a tie!" : `${winners[0]} wins!`}
        </h1>
        {winners.length > 1 ? <p className="mt-2 text-lg">{winners.join(" & ")} share the crown.</p> : null}
      </div>

      <ol className="space-y-2">
        {ranked.map((entry, index) => (
          <li key={entry.player + index} className="flex items-center justify-between rounded-2xl bg-felt-light/60 px-4 py-3">
            <span className="font-display text-lg font-bold">
              <span className="mr-3 text-cream/50">{index + 1}</span>
              {entry.player}
            </span>
            <span className="font-display text-2xl font-extrabold tabular-nums text-gold">{entry.score}</span>
          </li>
        ))}
      </ol>

      <div className="card-shadow overflow-hidden rounded-3xl bg-felt-deep">
        {card ? (
          <img src={card.url} alt={`Game card for ${game.name}`} className="w-full" />
        ) : (
          <div className="grid aspect-[9/16] place-items-center text-sm text-cream/60">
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
            Remix
          </Button>
          <Button variant="ghost" onClick={onNewTable}>
            New table
          </Button>
        </div>
      </div>
    </Screen>
  );
}
