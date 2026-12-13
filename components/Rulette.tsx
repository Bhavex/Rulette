"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { askReferee, getStatus, scanTable, streamGame, transcribe } from "@/lib/client/api";
import { fileToDataUrl } from "@/lib/client/image";
import { winnersOf } from "@/lib/client/gameCard";
import { onSpeechError, speak, stopSpeaking, unlockAudio, useRecorder } from "@/lib/client/voice";
import { ROUNDS_BY_MINUTES } from "@/lib/prompts";
import { DEMO_OBJECTS, SAMPLE_TABLE_PHOTO } from "@/lib/sampleGames";
import type { Exchange, Game, Minutes, Mode, Mood, TableObject, Twist } from "@/lib/types";
import { EndScreen } from "./EndScreen";
import { PlayScreen } from "./PlayScreen";
import { RuleCard } from "./RuleCard";
import { Button, DemoBadge, ErrorNote, Eyebrow, Screen, Segmented } from "./ui";

type Phase = "home" | "scanning" | "pieces" | "setup" | "reveal" | "play" | "end";

const SNAP_QUESTION = "Snap to settle: judge what the photo shows for this round.";

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}

function cleanGame(game: Game): Game {
  return {
    ...game,
    rounds: Math.min(Math.max(game.rounds || 3, 1), 9),
    setup: game.setup.slice(0, 3),
    rules: game.rules.slice(0, 5),
    twists: game.twists.slice(0, 3),
    scoreUnit: game.scoreUnit?.trim().toLowerCase() || "points",
    lowestWins:
      typeof game.lowestWins === "boolean" ? game.lowestWins : /\b(fewest|lowest|least)\b/i.test(game.winCondition),
  };
}

function introText(game: Game) {
  return [`${game.name}.`, game.hook, ...game.rules, `To win: ${game.winCondition}`].join(" ");
}

function twistFor(game: Game, round: number): Twist | null {
  return round >= 2 ? (game.twists[round - 2] ?? null) : null;
}

export default function Rulette() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [phase, setPhase] = useState<Phase>("home");
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [objects, setObjects] = useState<TableObject[]>([]);
  const [newObject, setNewObject] = useState("");
  const [players, setPlayers] = useState<string[]>(["", ""]);
  const [minutes, setMinutes] = useState<Minutes>(10);
  const [mood, setMood] = useState<Mood>("competitive");
  const [draftGame, setDraftGame] = useState<Partial<Game> | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [pastGames, setPastGames] = useState<string[]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [round, setRound] = useState(1);
  const [turn, setTurn] = useState(0);
  const [twistReveal, setTwistReveal] = useState<Twist | null>(null);
  const [houseRules, setHouseRules] = useState<string[]>([]);
  const [history, setHistory] = useState<Exchange[]>([]);
  const [exchange, setExchange] = useState<Exchange | null>(null);
  const [confident, setConfident] = useState(true);
  const [thinking, setThinking] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const recorder = useRecorder();
  const micBlocked = useRef(false);
  const narrateOn = useRef(false);
  const [narrate, setNarrate] = useState(false);

  const names = useMemo(() => players.map((player, index) => player.trim() || `Player ${index + 1}`), [players]);
  const safeObjects = objects.filter((object) => object.safe);
  const activeTwist = game ? twistFor(game, round) : null;

  useEffect(() => {
    getStatus().then((status) => {
      setMode(status.mode);
      if (status.problem) setError(status.problem);
    });
    onSpeechError(setError);
    return () => onSpeechError(null);
  }, []);

  function announce(text: string) {
    if (narrateOn.current) speak(text);
  }

  function toggleNarrate() {
    const next = !narrateOn.current;
    narrateOn.current = next;
    setNarrate(next);
    if (next) unlockAudio();
    else stopSpeaking();
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      setPhoto(dataUrl);
      setPhase("scanning");
      const result = await scanTable(dataUrl);
      setMode(result.mode);
      setObjects(result.objects);
      setPhase("pieces");
    } catch (caught) {
      setError(messageOf(caught));
      setPhase("home");
    }
  }

  function pickSampleTable() {
    setError(null);
    setPhoto(SAMPLE_TABLE_PHOTO);
    setObjects(DEMO_OBJECTS);
    setPhase("pieces");
  }

  function addObject(event: FormEvent) {
    event.preventDefault();
    const name = newObject.trim();
    if (!name) return;
    setObjects((current) => [...current, { name, count: 1, traits: [], safe: true }]);
    setNewObject("");
  }

  function resetPlay() {
    setScores(names.map(() => 0));
    setRound(1);
    setTurn(0);
    setTwistReveal(null);
    setHouseRules([]);
    setHistory([]);
    setExchange(null);
    setConfident(true);
    setShowRules(false);
  }

  async function invent(avoid: string[]) {
    unlockAudio();
    stopSpeaking();
    setError(null);
    setGame(null);
    setDraftGame(null);
    resetPlay();
    setPhase("reveal");
    try {
      const finished = cleanGame(
        await streamGame({ objects, players: names, minutes, mood, avoid }, (partial) => setDraftGame(partial)),
      );
      setGame(finished);
      setDraftGame(finished);
      setPastGames((current) => [...current, finished.name]);
      announce(introText(finished));
    } catch (caught) {
      setError(messageOf(caught));
    }
  }

  function startPlaying() {
    stopSpeaking();
    resetPlay();
    setPhase("play");
    announce("Lay me face-up in the middle. Round one. Go!");
  }

  async function ask(question: string, snap: string | null) {
    if (!game) return;
    const shown = snap ? "Snap to settle (photo of the table)" : question;
    setError(null);
    setThinking(true);
    setExchange({ q: shown, a: "" });
    try {
      const ruling = await askReferee({
        game,
        players: names,
        scores,
        round,
        activeTwist,
        houseRules,
        history,
        question,
        photo: snap,
      });
      setExchange({ q: shown, a: ruling.ruling });
      setConfident(ruling.confident);
      setHistory((current) => [...current, { q: question, a: ruling.ruling }]);
      const houseRule = ruling.houseRule.trim();
      if (houseRule) setHouseRules((current) => [...current, houseRule]);
      speak(ruling.ruling);
    } catch (caught) {
      setExchange(null);
      setError(messageOf(caught));
    } finally {
      setThinking(false);
    }
  }

  async function holdStart() {
    setError(null);
    micBlocked.current = false;
    try {
      await recorder.start();
    } catch {
      micBlocked.current = true;
      setError("The mic is blocked. Allow microphone access, or tap Type instead.");
    }
  }

  async function holdEnd() {
    const audio = await recorder.stop();
    if (!audio) {
      if (!micBlocked.current) setError("Keep holding the button while you speak, then let go.");
      return;
    }
    setThinking(true);
    try {
      const question = await transcribe(audio);
      if (!question) {
        setThinking(false);
        setError("I didn't catch that. Hold the button, speak, then let go, or tap Type instead.");
        return;
      }
      await ask(question, null);
    } catch (caught) {
      setThinking(false);
      setError(messageOf(caught));
    }
  }

  async function snap(file: File) {
    try {
      const dataUrl = await fileToDataUrl(file, 1280, 0.85);
      await ask(SNAP_QUESTION, dataUrl);
    } catch (caught) {
      setError(messageOf(caught));
    }
  }

  function nextRound() {
    if (!game) return;
    if (round >= game.rounds) {
      finish();
      return;
    }
    const next = round + 1;
    setRound(next);
    setTurn((next - 1) % names.length);
    setExchange(null);
    const twist = twistFor(game, next);
    if (twist) {
      setTwistReveal(twist);
      announce(`Twist card! ${twist.title}. ${twist.effect}`);
    } else {
      announce(`Round ${next}. Go!`);
    }
  }

  function finish() {
    setTwistReveal(null);
    setPhase("end");
    const winners = game ? winnersOf(names, scores, game.lowestWins) : [];
    announce(winners.length > 1 ? `It's a tie between ${winners.join(" and ")}!` : `Game over. ${winners[0]} wins!`);
  }

  function newTable() {
    stopSpeaking();
    setPhoto(null);
    setObjects([]);
    setGame(null);
    setDraftGame(null);
    setPastGames([]);
    setError(null);
    setPhase("home");
  }

  const demo = mode === "demo";

  if (phase === "play" && game) {
    return (
      <>
        <PlayScreen
          game={game}
          players={names}
          scores={scores}
          round={round}
          turn={turn}
          activeTwist={activeTwist}
          twistReveal={twistReveal}
          lastExchange={exchange}
          lastConfident={confident}
          thinking={thinking}
          recording={recorder.recording}
          demo={demo}
          onScore={(index, delta) =>
            setScores((current) => current.map((score, position) => (position === index ? score + delta : score)))
          }
          onHoldStart={holdStart}
          onHoldEnd={holdEnd}
          onSnap={snap}
          onType={(question) => ask(question, null)}
          onNextTurn={() => setTurn((current) => (current + 1) % names.length)}
          onNextRound={nextRound}
          onEnd={finish}
          onShowRules={() => setShowRules(true)}
          onDismissTwist={() => setTwistReveal(null)}
          onRepeat={() => exchange?.a && speak(exchange.a)}
          narrate={narrate}
          onToggleNarrate={toggleNarrate}
        />
        {error ? (
          <div className="fixed inset-x-4 bottom-28 z-40 mx-auto max-w-md">
            <ErrorNote message={error} onDismiss={() => setError(null)} floating />
          </div>
        ) : null}
        {showRules ? (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-felt-deep/90 p-4 backdrop-blur-sm">
            <div className="mx-auto max-w-md pb-24">
              <RuleCard game={game} writing={false} houseRules={houseRules} />
            </div>
            <div className="fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] mx-auto max-w-md">
              <Button variant="paper" className="w-full" onClick={() => setShowRules(false)}>
                Back to the game
              </Button>
            </div>
          </div>
        ) : null}
      </>
    );
  }

  if (phase === "end" && game) {
    return (
      <>
        <EndScreen
          game={game}
          players={names}
          scores={scores}
          photo={photo}
          onRemix={() => invent(pastGames)}
          onNewTable={newTable}
        />
        {error ? (
          <div className="fixed inset-x-4 bottom-4 z-40 mx-auto max-w-md">
            <ErrorNote message={error} onDismiss={() => setError(null)} floating />
          </div>
        ) : null}
      </>
    );
  }

  if (phase === "reveal") {
    const writing = !game && !error;
    return (
      <Screen className="gap-3">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setPhase("setup")} className="min-h-11 text-sm font-bold text-cream/70">
            ← Back
          </button>
          <div className="flex items-center gap-2">
            {demo ? <DemoBadge /> : null}
            <button
              type="button"
              onClick={toggleNarrate}
              aria-pressed={narrate}
              className="min-h-11 rounded-full border-2 border-cream/30 px-4 text-sm font-bold"
            >
              Narration {narrate ? "on" : "off"}
            </button>
          </div>
        </div>
        {game ? null : <Eyebrow>{writing ? "Inventing your game" : "Something went wrong"}</Eyebrow>}
        {draftGame || writing ? <RuleCard game={draftGame ?? {}} writing={writing} compact /> : null}
        {error ? <ErrorNote message={error} /> : null}
        <div className="mt-auto grid gap-2">
          {game ? (
            <>
              <Button onClick={startPlaying}>Lay the phone face-up and play</Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="ghost" className="min-h-12 text-base" onClick={() => speak(introText(game))}>
                  Read it again
                </Button>
                <Button variant="ghost" className="min-h-12 text-base" onClick={() => invent(pastGames)}>
                  Remix
                </Button>
              </div>
            </>
          ) : error ? (
            <Button onClick={() => invent(pastGames)}>Try again</Button>
          ) : null}
        </div>
      </Screen>
    );
  }

  if (phase === "setup") {
    return (
      <Screen className="gap-6">
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setPhase("pieces")} className="text-sm font-bold text-cream/70">
            ← Pieces
          </button>
          {demo ? <DemoBadge /> : null}
        </div>
        <div>
          <Eyebrow>Step 2 of 2</Eyebrow>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">Who&apos;s playing?</h1>
        </div>
        <div className="grid gap-2">
          {players.map((player, index) => (
            <div key={index} className="flex gap-2">
              <input
                value={player}
                onChange={(event) =>
                  setPlayers((current) => current.map((value, position) => (position === index ? event.target.value : value)))
                }
                placeholder={`Player ${index + 1}`}
                maxLength={16}
                className="min-h-13 flex-1 rounded-2xl bg-paper px-4 font-display text-lg font-bold text-ink outline-none ring-gold placeholder:font-sans placeholder:font-normal placeholder:text-ink/40 focus:ring-2"
              />
              {players.length > 2 ? (
                <button
                  type="button"
                  aria-label={`Remove ${names[index]}`}
                  onClick={() => setPlayers((current) => current.filter((_, position) => position !== index))}
                  className="grid w-13 shrink-0 place-items-center rounded-2xl bg-felt-deep/70 text-2xl font-bold text-cream ring-1 ring-cream/25 active:bg-ember"
                >
                  ✕
                </button>
              ) : null}
            </div>
          ))}
          {players.length < 6 ? (
            <button
              type="button"
              onClick={() => setPlayers((current) => [...current, ""])}
              className="min-h-12 rounded-2xl border-2 border-dashed border-cream/30 font-bold text-cream/80"
            >
              + Add player
            </button>
          ) : null}
        </div>
        <div className="grid gap-2">
          <p className="font-bold">How long?</p>
          <Segmented<Minutes>
            value={minutes}
            onChange={setMinutes}
            options={([5, 10, 15] as Minutes[]).map((value) => ({
              value,
              label: `${value} min`,
              hint: `${ROUNDS_BY_MINUTES[value]} rounds`,
            }))}
          />
        </div>
        <div className="grid gap-2">
          <p className="font-bold">Mood</p>
          <Segmented<Mood>
            value={mood}
            onChange={setMood}
            options={[
              { value: "competitive", label: "Competitive", hint: "Skill, tension, a fair winner" },
              { value: "chaotic", label: "Chaotic", hint: "Steals, swaps, surprises" },
            ]}
          />
        </div>
        <div className="mt-auto">
          <Button className="w-full" onClick={() => invent(pastGames)}>
            Invent the game
          </Button>
          {players.some((player) => !player.trim()) ? (
            <p className="mt-2 text-center text-sm text-cream/60">Blank names play as Player 1, Player 2 and so on.</p>
          ) : null}
        </div>
      </Screen>
    );
  }

  if (phase === "pieces") {
    return (
      <Screen className="gap-5">
        <div className="flex items-center justify-between">
          <button type="button" onClick={newTable} className="text-sm font-bold text-cream/70">
            ← Retake
          </button>
          {demo ? <DemoBadge /> : null}
        </div>
        <div>
          <Eyebrow>Step 1 of 2</Eyebrow>
          <h1 className="mt-1 font-display text-4xl font-extrabold leading-none tracking-tight">Here&apos;s what I see</h1>
        </div>
        {photo ? (
          <img src={photo} alt="Your table" className="aspect-[16/9] w-full rounded-3xl object-cover ring-2 ring-cream/20" />
        ) : null}
        <p className="text-cream/75">Tap ✕ to remove anything you don&apos;t want in the game.</p>
        <ul className="flex flex-wrap gap-2">
          {objects.map((object, index) => (
            <li
              key={object.name + index}
              className={`deal flex items-center gap-2 rounded-full py-2 pl-4 pr-2 ${
                object.safe ? "bg-paper text-ink card-shadow" : "bg-felt-deep/60 text-cream/60 line-through"
              }`}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="font-display font-bold">
                {object.count > 1 ? `${object.count} × ` : ""}
                {object.name}
              </span>
              <button
                type="button"
                aria-label={`Remove ${object.name}`}
                onClick={() => setObjects((current) => current.filter((_, position) => position !== index))}
                className="grid h-7 w-7 place-items-center rounded-full bg-ink/10 text-sm"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
        {objects.some((object) => !object.safe) ? (
          <p className="text-sm text-cream/60">Crossed-out items stay out of the game for safety.</p>
        ) : null}
        {!objects.length ? <p className="text-cream/75">I couldn&apos;t spot anything. Add items below or retake the photo.</p> : null}
        <form onSubmit={addObject} className="flex gap-2">
          <input
            value={newObject}
            onChange={(event) => setNewObject(event.target.value)}
            placeholder="Add something I missed"
            maxLength={30}
            className="min-h-12 flex-1 rounded-full bg-felt-deep/60 px-4 text-cream outline-none ring-1 ring-cream/20 placeholder:text-cream/40 focus:ring-gold"
          />
          <Button type="submit" variant="ghost" className="min-h-12 px-5 text-base">
            Add
          </Button>
        </form>
        <div className="pt-1">
          <Button className="w-full" disabled={!safeObjects.length} onClick={() => setPhase("setup")}>
            Looks right
          </Button>
        </div>
      </Screen>
    );
  }

  if (phase === "scanning") {
    return (
      <Screen className="items-center justify-center gap-6 text-center">
        {photo ? (
          <div className="relative w-full overflow-hidden rounded-[28px] ring-2 ring-cream/20">
            <img src={photo} alt="Your table" className="aspect-[4/5] w-full object-cover" />
            <div className="shimmer absolute inset-0 opacity-60" />
          </div>
        ) : null}
        <div>
          <Eyebrow>Looking at your table</Eyebrow>
          <p className="mt-2 font-display text-3xl font-extrabold">Counting coins, sizing up cups…</p>
        </div>
      </Screen>
    );
  }

  return (
    <Screen className="gap-6">
      <div className="flex min-h-8 items-center justify-end">{demo ? <DemoBadge /> : null}</div>
      <div className="mt-6">
        <img src="/icon.svg" alt="" className="mb-6 h-16 w-16 rounded-2xl" />
        <Eyebrow>Rulette</Eyebrow>
        <h1 className="mt-2 font-display text-[56px] font-extrabold leading-[0.9] tracking-tight">
          Empty your
          <br />
          pockets.
        </h1>
        <p className="mt-4 text-lg leading-snug text-cream/80">
          I&apos;ll invent a brand-new game from whatever is on the table, then referee it by watching the table.
        </p>
      </div>
      <ol className="grid gap-3 text-[15px]">
        {[
          ["Snap the table", "Coins, keys, cups, cards. Anything goes."],
          ["Get a new game", "Rules in seconds, read aloud."],
          ["Play with a referee", "Ask out loud. Snap a photo to settle close calls."],
        ].map(([title, text], index) => (
          <li key={title} className="flex gap-3 rounded-2xl bg-felt-deep/40 p-3 ring-1 ring-cream/10">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold font-display font-extrabold text-ink">
              {index + 1}
            </span>
            <span>
              <span className="block font-display font-bold">{title}</span>
              <span className="text-cream/70">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      {error ? <ErrorNote message={error} onDismiss={() => setError(null)} /> : null}
      <div className="mt-auto grid gap-3">
        <label className="inline-flex min-h-16 cursor-pointer items-center justify-center rounded-full bg-gold px-6 font-display text-xl font-extrabold text-ink shadow-[0_10px_30px_-12px_rgba(244,182,63,0.8)]">
          Scan the table
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              onPhoto(file);
            }}
          />
        </label>
        <button type="button" onClick={pickSampleTable} className="min-h-12 text-sm font-bold text-cream/70 underline underline-offset-4">
          No camera? Use a sample table
        </button>
      </div>
    </Screen>
  );
}
