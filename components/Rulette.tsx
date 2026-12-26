"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { OFFLINE_MESSAGE, SLOW_MESSAGE, askReferee, getPitches, getStatus, scanTable, streamGame, transcribe } from "@/lib/client/api";
import { fileToDataUrl, thumbnail } from "@/lib/client/image";
import { clearPartyStart, peekPartyStart, takeReplay, type PartyStart } from "@/lib/client/launch";
import { recordGame, sameName } from "@/lib/client/records";
import { getSettings, setSetting, useSettings } from "@/lib/client/settings";
import { feel } from "@/lib/client/feedback";
import { joinNames, line } from "@/lib/referee";
import { winnersOf } from "@/lib/client/gameCard";
import { onSpeechError, preloadSpeech, speak, speakParts, stopSpeaking, unlockAudio, useRecorder } from "@/lib/client/voice";
import { ROUNDS_BY_MINUTES } from "@/lib/prompts";
import { FEW_OBJECTS_TIP, TOO_FEW_OBJECTS, enoughObjects, fewObjects, soundsDangerous } from "@/lib/objects";
import { DEMO_OBJECTS, SAMPLE_TABLE_PHOTO, demoGame, demoPitches, demoRuling } from "@/lib/sampleGames";
import type { Exchange, Game, Minutes, Mode, Mood, Pitch, RefereeRequest, TableObject, Twist } from "@/lib/types";
import Link from "next/link";
import { Icon } from "./Icon";
import { Tilt } from "./Tilt";
import { EndScreen } from "./EndScreen";
import { Menu, type MenuItem } from "./Menu";
import { PlayScreen } from "./PlayScreen";
import { MECHANIC_LABEL, RuleCard } from "./RuleCard";
import { Waiting } from "./Waiting";
import { CrewPicker } from "./crew/CrewPicker";
import { RefereePicker } from "./RefereePicker";
import { Rulo } from "./Rulo";
import { PartyBanner } from "./party/PartyBanner";
import { PartyReturn } from "./party/PartyReturn";
import { SaveToCrew } from "./crew/SaveToCrew";
import { ShowTabs } from "./shell/ShowTabs";
import { Button, DemoBadge, ErrorNote, Eyebrow, Screen, Segmented, TopBar } from "./ui";

type Phase = "home" | "scanning" | "pieces" | "setup" | "ideas" | "reveal" | "play" | "end";

type Saved = {
  game: Game;
  players: string[];
  scores: number[];
  round: number;
  turn: number;
  houseRules: string[];
  history: Exchange[];
  photo: string | null;
  minutes: Minutes;
  mood: Mood;
  objects: TableObject[];
  pastGames: string[];
};

const SNAP_QUESTION = "Snap to settle: judge what the photo shows for this round.";
const SAVE_KEY = "rulette-game";
const QUICK_ADD = ["coin", "pen", "steel cup", "house key", "bottle cap", "playing card", "eraser"];

function messageOf(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}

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

const MECHANIC_STYLE: Record<string, { band: string; tint: string; label: string; chip: string }> = {
  stack_and_balance: { band: "bg-sun", tint: "bg-[#fff3d6]", label: "text-[#8a5a00]", chip: "bg-sun text-ink" },
  push_your_luck: { band: "bg-ember", tint: "bg-[#ffe8e0]", label: "text-[#b2361d]", chip: "bg-ember text-paper" },
  trading: { band: "bg-[#1f7a52]", tint: "bg-[#e3f0e6]", label: "text-[#1f6a47]", chip: "bg-[#1f7a52] text-paper" },
  speed_and_reaction: { band: "bg-[#c2185b]", tint: "bg-[#fbe6ee]", label: "text-[#a3154c]", chip: "bg-[#c2185b] text-paper" },
  bluff_and_hide: { band: "bg-[#5b3c8c]", tint: "bg-[#efe8f8]", label: "text-[#5b3c8c]", chip: "bg-[#5b3c8c] text-paper" },
  flick_and_aim: { band: "bg-[#2a64c4]", tint: "bg-[#e4edfb]", label: "text-[#2a64c4]", chip: "bg-[#2a64c4] text-paper" },
  memory: { band: "bg-[#0f6f78]", tint: "bg-[#e0f2f3]", label: "text-[#0f6f78]", chip: "bg-[#0f6f78] text-paper" },
};

function plainName(object: string) {
  return object
    .replace(/\s*\(.*?\)\s*/g, " ")
    .replace(/^\s*\d+\s*[x×]\s*/i, "")
    .trim();
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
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

function introParts(game: Game) {
  const half = Math.ceil(game.rules.length / 2);
  return [
    `${game.name}. ${game.hook}`,
    game.setup.length ? `First, set up the table. ${game.setup.join(" ")}` : "",
    `Now, how to play. ${game.rules.slice(0, half).join(" ")}`,
    [...game.rules.slice(half), `To win: ${game.winCondition}`].join(" "),
  ].filter(Boolean);
}

function twistFor(game: Game, round: number): Twist | null {
  return round >= 2 ? (game.twists[round - 2] ?? null) : null;
}

export default function Rulette() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [phase, setPhase] = useState<Phase>("home");
  const [error, setError] = useState<string | null>(null);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [objects, setObjects] = useState<TableObject[]>([]);
  const [newObject, setNewObject] = useState("");
  const [players, setPlayers] = useState<string[]>(["", ""]);
  const [minutes, setMinutes] = useState<Minutes>(10);
  const [mood, setMood] = useState<Mood>("competitive");
  const [pitches, setPitches] = useState<Pitch[] | null>(null);
  const [seenIdeas, setSeenIdeas] = useState<string[]>([]);
  const [chosen, setChosen] = useState<Pitch | null>(null);
  const [draftGame, setDraftGame] = useState<Partial<Game> | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [pastGames, setPastGames] = useState<string[]>([]);
  const [scores, setScores] = useState<number[]>([]);
  const [round, setRound] = useState(1);
  const [scored, setScored] = useState(false);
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
  const settings = useSettings();
  const offline = settings.offline;
  const savedText = useSyncExternalStore(subscribeNothing, readSave, () => null);

  const names = useMemo(() => players.map((player, index) => player.trim() || `Player ${index + 1}`), [players]);
  const saved = useMemo(() => {
    if (!savedText) return null;
    try {
      return JSON.parse(savedText) as Saved;
    } catch {
      return null;
    }
  }, [savedText]);
  const activeTwist = game ? twistFor(game, round) : null;

  useEffect(() => {
    getStatus().then((status) => {
      setMode(status.mode);
      if (status.problem) setError(status.problem);
    });
    onSpeechError(setError);
    return () => onSpeechError(null);
  }, []);

  const [autoStage, setAutoStage] = useState<"load" | "pick" | null>(null);
  const replayNow = useEffectEvent(() => resume());
  const partyNow = useEffectEvent((start: PartyStart) => {
    clearPartyStart();
    clearSave();
    setPlayers(start.players.length >= 2 ? start.players.slice(0, 6) : ["", ""]);
    if (start.minutes) setMinutes(start.minutes);
    setGame(null);
    setDraftGame(null);
    setPitches(null);
    setError(null);
    if (start.objects?.length) {
      setObjects(start.objects);
      setPhoto(null);
      if (start.auto) {
        setAutoStage("load");
        setPhase("ideas");
      } else setPhase("setup");
    } else {
      setObjects([]);
      setPhoto(null);
      setPhase("home");
    }
  });
  const autoLoad = useEffectEvent(() => {
    setAutoStage("pick");
    void loadIdeas(pastGames);
  });
  const autoPick = useEffectEvent((options: Pitch[]) => {
    setAutoStage(null);
    void invent(options[Math.floor(Math.random() * options.length)]);
  });

  useEffect(() => {
    const start = peekPartyStart("table");
    if (!start) return;
    const timer = window.setTimeout(() => partyNow(start), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (autoStage === "load" && objects.length) {
      const timer = window.setTimeout(autoLoad, 0);
      return () => window.clearTimeout(timer);
    }
    if (autoStage === "pick" && pitches?.length) {
      const options = pitches;
      const timer = window.setTimeout(() => autoPick(options), 0);
      return () => window.clearTimeout(timer);
    }
  }, [autoStage, objects, pitches]);

  useEffect(() => {
    if (!takeReplay("table")) return;
    const timer = window.setTimeout(replayNow, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (phase !== "play" || !game) return;
    const state: Saved = { game, players, scores, round, turn, houseRules, history, photo, minutes, mood, objects, pastGames };
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {
      try {
        window.localStorage.setItem(SAVE_KEY, JSON.stringify({ ...state, photo: null }));
      } catch {}
    }
  }, [phase, game, players, scores, round, turn, houseRules, history, photo, minutes, mood, objects, pastGames]);

  function readAloud(current: Game) {
    unlockAudio();
    setVoiceLoading(true);
    speakParts(introParts(current), () => setVoiceLoading(false)).finally(() => setVoiceLoading(false));
  }

  function announce(text: string) {
    if (getSettings().narrate) speak(text);
  }

  function toggleNarrate() {
    const next = !getSettings().narrate;
    setSetting("narrate", next);
    if (next) unlockAudio();
  }

  function setOfflineMode(next: boolean) {
    setSetting("offline", next);
    setError(null);
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      const dataUrl = await fileToDataUrl(file);
      setPhoto(dataUrl);
      if (getSettings().offline) {
        setObjects(DEMO_OBJECTS);
        setPhase("pieces");
        return;
      }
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

  function typeObjects() {
    setError(null);
    setPhoto(null);
    setObjects([]);
    setPhase("pieces");
  }

  function addNamed(name: string) {
    const clean = name.trim();
    if (!clean) return;
    setObjects((current) => {
      const index = current.findIndex((object) => object.name.toLowerCase() === clean.toLowerCase());
      if (index === -1) return [...current, { name: clean, count: 1, traits: [], safe: !soundsDangerous(clean) }];
      return current.map((object, position) => (position === index ? { ...object, count: object.count + 1 } : object));
    });
  }

  function addObject(event: FormEvent) {
    event.preventDefault();
    addNamed(newObject);
    setNewObject("");
  }

  function resetPlay() {
    setScores(names.map(() => 0));
    setRound(1);
    setTurn(0);
    setScored(false);
    setTwistReveal(null);
    setHouseRules([]);
    setHistory([]);
    setExchange(null);
    setConfident(true);
    setShowRules(false);
  }

  async function loadIdeas(avoid: string[]) {
    unlockAudio();
    stopSpeaking();
    setError(null);
    setPitches(null);
    setPhase("ideas");
    try {
      let fresh: Pitch[];
      if (getSettings().offline) {
        await wait(400);
        fresh = demoPitches(avoid);
      } else {
        const result = await getPitches({ objects, players: names, minutes, mood, avoid });
        setMode(result.mode);
        fresh = result.pitches;
      }
      setPitches(fresh);
      feel("deal");
      setSeenIdeas((current) => [...current, ...fresh.map((pitch) => pitch.name)]);
    } catch (caught) {
      setError(messageOf(caught));
    }
  }

  async function invent(pitch: Pitch | null) {
    unlockAudio();
    stopSpeaking();
    setError(null);
    setChosen(pitch);
    setGame(null);
    setDraftGame(null);
    resetPlay();
    setPhase("reveal");
    try {
      let built: Game;
      if (getSettings().offline) {
        await wait(500);
        built = demoGame(pitch?.name, pastGames, ROUNDS_BY_MINUTES[minutes], names);
      } else {
        built = await streamGame({ objects, players: names, minutes, mood, avoid: pastGames, pitch }, (partial) =>
          setDraftGame(partial),
        );
      }
      const finished = cleanGame(built);
      setGame(finished);
      feel("place");
      setDraftGame(finished);
      setPastGames((current) => [...current, finished.name]);
      if (getSettings().narrate) speakParts(introParts(finished));
      else preloadSpeech(introParts(finished)[0]);
    } catch (caught) {
      setError(messageOf(caught));
    }
  }

  function toggleCrew(name: string) {
    setPlayers((current) => {
      const at = current.findIndex((player) => sameName(player, name));
      if (at >= 0) return current.length > 2 ? current.filter((_, position) => position !== at) : current.map((player, position) => (position === at ? "" : player));
      const blank = current.findIndex((player) => !player.trim());
      if (blank >= 0) return current.map((player, position) => (position === blank ? name : player));
      return current.length < 6 ? [...current, name] : current;
    });
  }

  function startPlaying() {
    unlockAudio();
    stopSpeaking();
    resetPlay();
    setPhase("play");
    if (game) announce(`Lay me face-up in the middle. ${line(settings.referee, "start", { game: game.name, name: names[0] })}`);
  }

  function resume() {
    if (!saved) return;
    unlockAudio();
    setGame(saved.game);
    setDraftGame(saved.game);
    setPlayers(saved.players);
    setScores(saved.scores);
    setRound(saved.round);
    setTurn(saved.turn);
    setHouseRules(saved.houseRules);
    setHistory(saved.history);
    setPhoto(saved.photo);
    setMinutes(saved.minutes);
    setMood(saved.mood);
    setObjects(saved.objects);
    setPastGames(saved.pastGames);
    setExchange(null);
    setTwistReveal(null);
    setError(null);
    setPhase("play");
  }

  async function ask(question: string, snap: string | null) {
    if (!game) return;
    const shown = snap ? "Snap to settle (photo of the table)" : question;
    setError(null);
    setThinking(true);
    setExchange({ q: shown, a: "" });
    const request: RefereeRequest = {
      style: settings.referee,
      game,
      players: names,
      scores,
      round,
      activeTwist,
      houseRules,
      history,
      question,
      photo: snap,
    };
    try {
      const ruling = getSettings().offline ? (await wait(500), demoRuling(request)) : await askReferee(request);
      feel("ruling");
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
    if (getSettings().offline) {
      micBlocked.current = true;
      setError("Voice questions need the internet. In Offline backup, tap Type instead.");
      return;
    }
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
      feel("snap");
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
    setScored(false);
    setTurn((next - 1) % names.length);
    setExchange(null);
    const twist = twistFor(game, next);
    if (twist) {
      setTwistReveal(twist);
      feel("twist");
      announce(line(settings.referee, "twist", { twist: `${twist.title}. ${twist.effect.trim().replace(/[.!?]+$/, "")}` }));
    } else {
      feel("round");
      const ranked = [...scores].map((score, index) => ({ score, name: names[index] })).sort((a, b) => (game.lowestWins ? a.score - b.score : b.score - a.score));
      const close = names.length > 1 && ranked[0].score !== 0 && Math.abs(ranked[0].score - ranked[1].score) <= 1;
      announce(
        close
          ? line(settings.referee, "close", { leader: ranked[0].name, chaser: ranked[1].name })
          : line(settings.referee, "round", { round: next, name: names[(next - 1) % names.length] }),
      );
    }
  }

  function endLine(winners: string[]) {
    const seed = scores.reduce((total, score) => total + Math.abs(score), names.join("").length);
    return winners.length > 1
      ? line(settings.referee, "tie", { names: joinNames(winners) }, seed)
      : line(settings.referee, "win", { name: winners[0] ?? "" }, seed);
  }

  function finish() {
    setTwistReveal(null);
    clearSave();
    setPhase("end");
    feel("win");
    const winners = game ? winnersOf(names, scores, game.lowestWins) : [];
    if (game && scores.some((score) => score !== 0)) {
      const entry = { side: "table" as const, name: game.name, players: names, scores, winners, lowestWins: game.lowestWins, scoreUnit: game.scoreUnit, game, minutes, mood, objects };
      void (photo ? thumbnail(photo) : Promise.resolve(null)).then((small) => recordGame({ ...entry, photo: small }));
    }
    announce(endLine(winners));
  }

  function newTable() {
    stopSpeaking();
    clearSave();
    setPhoto(null);
    setObjects([]);
    setGame(null);
    setDraftGame(null);
    setPitches(null);
    setSeenIdeas([]);
    setChosen(null);
    setPastGames([]);
    setError(null);
    setPhase("home");
  }

  const demo = mode === "demo";
  const badge = offline ? <DemoBadge label="Offline" /> : demo ? <DemoBadge /> : null;
  const status = offline ? "Offline backup" : demo ? "Demo mode" : mode === "live" ? "Live AI" : "Connecting…";
  const networkTrouble = error === OFFLINE_MESSAGE || error === SLOW_MESSAGE;
  const offerOffline =
    !offline && !!error && (networkTrouble || phase === "home" || phase === "ideas" || phase === "reveal" || phase === "scanning");
  const errorAction = offerOffline ? { label: "Use offline backup", onClick: () => setOfflineMode(true) } : undefined;

  const playItems: MenuItem[] =
    phase === "play" && game
      ? [
          { label: "Show the rules", onSelect: () => setShowRules(true) },
          { label: "Restart this game", hint: "Scores back to zero, round 1", onSelect: () => startPlaying() },
          { label: "End the game now", hint: "Jump to the winner", onSelect: () => finish() },
        ]
      : [];
  const tableItems: MenuItem[] =
    phase === "home" ? [] : [{ label: "New table", hint: "Start again with a new photo", onSelect: () => newTable(), danger: true }];
  const menu = (
    <Menu
      status={status}
      toggles={[
        { label: "Narration", hint: "Announce rounds, twists and the winner", on: settings.narrate, onToggle: toggleNarrate },
        {
          label: "Sound effects",
          hint: "Blips for points, twists and the winner",
          on: settings.sound,
          onToggle: () => setSetting("sound", !settings.sound),
        },
        { label: "Offline backup", hint: "Ready-made games that work with no internet", on: offline, onToggle: () => setOfflineMode(!offline) },
      ]}
      items={[...playItems, ...tableItems]}
    />
  );

  if (phase === "play" && game) {
    return (
      <>
        <PlayScreen
          game={game}
          players={names}
          scores={scores}
          scored={scored}
          round={round}
          turn={turn}
          activeTwist={activeTwist}
          twistReveal={twistReveal}
          lastExchange={exchange}
          lastConfident={confident}
          thinking={thinking}
          recording={recorder.recording}
          demo={demo || offline}
          menu={menu}
          onScore={(index, delta) => {
            feel(delta > 0 ? "up" : "down");
            setScored(true);
            setScores((current) => current.map((score, position) => (position === index ? score + delta : score)));
          }}
          onHoldStart={holdStart}
          onHoldEnd={holdEnd}
          onSnap={snap}
          onType={(question) => ask(question, null)}
          onOpenType={() => setError(null)}
          onNextTurn={() => setTurn((current) => (current + 1) % names.length)}
          onNextRound={nextRound}
          onEnd={finish}
          onShowRules={() => setShowRules(true)}
          onDismissTwist={() => setTwistReveal(null)}
          onRepeat={() => exchange?.a && speak(exchange.a)}
        />
        {error ? (
          <div className="fixed inset-x-4 bottom-28 z-40 mx-auto max-w-md">
            <ErrorNote message={error} onDismiss={() => setError(null)} action={errorAction} floating />
          </div>
        ) : null}
        {showRules ? (
          <div role="dialog" aria-modal="true" aria-label="Rules" className="fixed inset-0 z-50 flex flex-col bg-felt-deep">
            <div className="mx-auto flex w-full max-w-md shrink-0 items-center justify-between px-4 pb-2 pt-[max(1rem,env(safe-area-inset-top))]">
              <p className="font-display text-xl font-extrabold">Rules</p>
              <button
                type="button"
                aria-label="Close rules"
                onClick={() => setShowRules(false)}
                className="grid h-12 w-12 place-items-center rounded-2xl bg-paper text-2xl font-bold text-ink ring-2 ring-ink active:bg-sun"
              >
                <Icon name="x" size={16} />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-[calc(6.5rem+env(safe-area-inset-bottom))]">
              <div className="mx-auto max-w-md">
                <RuleCard game={game} writing={false} houseRules={houseRules} />
              </div>
            </div>
            <div className="fixed inset-x-0 bottom-0 border-t border-ink/15 bg-felt-deep px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mx-auto max-w-md">
                <Button variant="paper" className="w-full" onClick={() => setShowRules(false)}>
                  Back to the game
                </Button>
              </div>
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
          menu={menu}
          extra={
            <>
              <PartyReturn />
              <SaveToCrew names={names} />
            </>
          }
          host={
            <div className="mx-auto mb-3 flex max-w-xs flex-col items-center gap-2">
              <Rulo mood="celebrating" style={settings.referee} size={104} />
              <p className="fade-up rounded-2xl bg-paper px-4 py-2 font-display text-base font-bold text-ink">
                {endLine(winnersOf(names, scores, game.lowestWins))}
              </p>
            </div>
          }
          onRemix={() => loadIdeas(seenIdeas)}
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
    const meta = [`${names.length} players`, `${ROUNDS_BY_MINUTES[minutes]} rounds`, `about ${minutes} min`];
    return (
      <Screen className="gap-3">
        <TopBar back={{ label: "Ideas", onClick: () => (pitches ? setPhase("ideas") : loadIdeas(seenIdeas)) }} badge={badge} menu={menu} />
        {game ? null : <Eyebrow>{writing ? "Writing your rules" : "Something went wrong"}</Eyebrow>}
        {writing && !draftGame ? (
          <Waiting
            seconds={36}
            steps={["Rulo is writing your rules", "Playing it once in his head", "Fixing anything unfair", "Shuffling the twist cards"]}
          />
        ) : null}
        {draftGame || writing ? <RuleCard game={draftGame ?? chosen ?? {}} writing={writing} compact meta={game ? meta : undefined} /> : null}
        {error ? <ErrorNote message={error} action={errorAction} /> : null}
        <div className="mt-auto grid gap-2 pt-2">
          {game ? (
            <>
              <Button onClick={startPlaying}>Lay the phone face-up and play</Button>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="ghost" className="min-h-12 text-base" disabled={voiceLoading} onClick={() => readAloud(game)}>
                  {voiceLoading ? "One second…" : "Read it aloud"}
                </Button>
                <Button variant="ghost" className="min-h-12 text-base" onClick={() => loadIdeas(seenIdeas)}>
                  Other ideas
                </Button>
              </div>
            </>
          ) : error ? (
            <Button onClick={() => invent(chosen)}>Try again</Button>
          ) : null}
        </div>
      </Screen>
    );
  }

  if (phase === "ideas") {
    return (
      <Screen className="gap-4">
        <TopBar back={{ label: "Players", onClick: () => setPhase("setup") }} badge={badge} menu={menu} />
        <div>
          <Eyebrow>Pick your game</Eyebrow>
          <h1 className="mt-1 font-display text-4xl font-extrabold leading-[0.95] tracking-tight">Three ideas for your table</h1>
        </div>
        {!pitches && !error ? (
          <Waiting
            seconds={28}
            steps={["Rulo is studying your pieces", "Inventing six games", "Testing which ones are fun", "Keeping the best three"]}
          />
        ) : null}
        <div className="grid gap-3">
          {pitches
            ? pitches.map((pitch, index) => {
                const look = MECHANIC_STYLE[pitch.mechanic] ?? MECHANIC_STYLE.trading;
                return (
                  <button
                    key={pitch.name + index}
                    type="button"
                    onClick={() => invent(pitch)}
                    style={{ animationDelay: `${index * 170}ms`, ["--deal-rot" as string]: `${[-14, 9, -6][index % 3]}deg` }}
                    className={`deal-in card-shadow relative overflow-hidden rounded-[26px] p-4 pt-5 text-left text-ink transition active:scale-[0.98] ${
                      look.tint
                    } ${index === 1 ? "rotate-[0.6deg]" : "rotate-[-0.6deg]"}`}
                  >
                    <span className={`absolute inset-x-0 top-0 h-2 ${look.band}`} />
                    <span className="flex items-center justify-between gap-2">
                      <span
                        className={`flex min-w-0 items-center gap-1.5 text-[11px] font-bold font-mono uppercase tracking-[0.06em] ${
                          look.label
                        }`}
                      >
                        <Icon name="dot" size={12} />
                        <span className="truncate">{MECHANIC_LABEL[pitch.mechanic] ?? pitch.mechanic}</span>
                      </span>
                      <span className="shrink-0 whitespace-nowrap rounded-full bg-ink px-3 py-1.5 font-display text-sm font-extrabold text-paper">
                        Play this
                      </span>
                    </span>
                    <span className="mt-2 block font-display text-[28px] font-extrabold leading-none tracking-tight">{pitch.name}</span>
                    <span className="mt-2 block text-[15px] leading-snug text-ink/80">{pitch.hook}</span>
                    <span className="mt-2 block text-sm leading-snug text-ink/65">{pitch.howItPlays}</span>
                    {pitch.objectsUsed.length ? (
                      <span className="mt-3 flex flex-wrap items-center gap-1.5">
                        {[...new Set(pitch.objectsUsed.map(plainName))].slice(0, 5).map((object, position) =>
                          position === 0 ? (
                            <span
                              key={object}
                              className={`rounded-full px-2.5 py-1 text-xs font-extrabold capitalize ${
                                look.chip
                              }`}
                            >
                              <span className="normal-case opacity-80">Main · </span>
                              {object}
                            </span>
                          ) : (
                            <span key={object} className="rounded-full bg-ink/[0.07] px-2.5 py-1 text-xs font-bold capitalize">
                              {object}
                            </span>
                          ),
                        )}
                      </span>
                    ) : null}
                    <span
                      aria-hidden
                      className="deal-back halftone pointer-events-none absolute inset-0 z-10 grid place-items-center bg-riso"
                      style={{ animationDelay: `${index * 170}ms` }}
                    >
                      <span className="grid h-16 w-16 place-items-center rounded-full border-[3px] border-ink bg-paper font-display text-3xl font-black text-ink">R</span>
                    </span>
                  </button>
                );
              })
            : !error
              ? [0, 1, 2].map((index) => (
                  <div key={index} className="rounded-[26px] bg-paper/90 p-4">
                    <div className="shimmer h-3 w-24 rounded" />
                    <div className="shimmer mt-3 h-7 w-2/3 rounded-lg" />
                    <div className="shimmer mt-3 h-4 w-full rounded" />
                    <div className="shimmer mt-2 h-4 w-4/5 rounded" />
                  </div>
                ))
              : null}
        </div>
        {error ? <ErrorNote message={error} action={errorAction} /> : null}
        <div className="mt-auto grid grid-cols-2 gap-2 pt-1">
          <Button variant="ghost" className="min-h-12 whitespace-nowrap px-4 text-base" disabled={!pitches && !error} onClick={() => loadIdeas(seenIdeas)}>
            <Icon name="refresh" size={18} />
            New ideas
          </Button>
          <Button
            variant="ghost"
            className="min-h-12 text-base"
            disabled={!pitches?.length}
            onClick={() => pitches?.length && invent(pitches[Math.floor(Math.random() * pitches.length)])}
          >
            Surprise me
          </Button>
        </div>
      </Screen>
    );
  }

  if (phase === "setup") {
    return (
      <Screen className="gap-6">
        <TopBar back={{ label: "Pieces", onClick: () => setPhase("pieces") }} badge={badge} menu={menu} />
        <PartyBanner />
        <div>
          <Eyebrow>Step 2 of 3</Eyebrow>
          <h1 className="mt-1 font-display text-4xl font-extrabold tracking-tight">Who&apos;s playing?</h1>
        </div>
        <CrewPicker selected={players} onToggle={toggleCrew} />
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
                className="min-h-13 flex-1 rounded-2xl bg-paper px-4 font-display text-lg font-bold text-ink outline-none ring-2 ring-ink focus:ring-riso placeholder:font-sans placeholder:font-normal placeholder:text-ink/40 "
              />
              {players.length > 2 ? (
                <button
                  type="button"
                  aria-label={`Remove ${names[index]}`}
                  onClick={() => setPlayers((current) => current.filter((_, position) => position !== index))}
                  className="grid w-13 shrink-0 place-items-center rounded-2xl bg-paper text-2xl font-bold text-ink ring-2 ring-ink active:bg-sun"
                >
                  <Icon name="x" size={16} />
                </button>
              ) : null}
            </div>
          ))}
          {players.length < 6 ? (
            <button
              type="button"
              onClick={() => setPlayers((current) => [...current, ""])}
              className="min-h-12 rounded-2xl border-2 border-dashed border-ink/50 font-bold text-ink/80"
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
        <RefereePicker />
        <div className="mt-auto">
          <Button className="w-full" onClick={() => loadIdeas(seenIdeas)}>
            Show me game ideas
          </Button>
          {players.some((player) => !player.trim()) ? (
            <p className="mt-2 text-center text-sm text-ink/60">Blank names play as Player 1, Player 2 and so on.</p>
          ) : null}
        </div>
      </Screen>
    );
  }

  if (phase === "pieces") {
    const missing = QUICK_ADD.filter((name) => !objects.some((object) => object.name.toLowerCase() === name));
    return (
      <Screen className="gap-5">
        <TopBar back={{ label: photo ? "Retake" : "Table", onClick: newTable }} badge={badge} menu={menu} />
        <div>
          <Eyebrow>Step 1 of 3</Eyebrow>
          <h1 className="mt-1 font-display text-4xl font-extrabold leading-none tracking-tight">
            {photo ? "Here's what I see" : "What's on your table?"}
          </h1>
        </div>
        {photo ? (
          <img src={photo} alt="Your table" className="aspect-[16/9] w-full rounded-3xl object-cover ring-2 ring-ink/20" />
        ) : null}
        {offline && photo && photo !== SAMPLE_TABLE_PHOTO ? (
          <p className="rounded-2xl bg-sun/15 px-4 py-3 text-sm text-ink">
            Offline backup can&apos;t look at photos, so these are sample pieces. Edit them to match your table.
          </p>
        ) : (
          <p className="text-ink/75">
            {photo || objects.length
              ? "Tap the cross to remove anything you don't want in the game."
              : "Add the small things around you. Tap one twice if you have two."}
          </p>
        )}
        <ul className="flex flex-wrap gap-2">
          {objects.map((object, index) => (
            <li
              key={object.name + index}
              className={`deal flex items-center gap-2 rounded-full py-2 pl-4 pr-2 ${
                object.safe ? "bg-paper text-ink card-shadow" : "bg-felt-deep text-ink/60 line-through ring-2 ring-ink/30"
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
                className="grid h-8 w-8 place-items-center rounded-full bg-ink/10 text-sm"
              >
                <Icon name="x" size={16} />
              </button>
            </li>
          ))}
        </ul>
        {objects.some((object) => !object.safe) ? (
          <p className="text-sm text-ink/60">Crossed-out items stay out of the game for safety.</p>
        ) : null}
        {photo && !objects.length ? <p className="text-ink/75">I couldn&apos;t spot anything. Add items below or retake the photo.</p> : null}
        <div>
          <p className="mb-2 text-xs font-bold font-mono uppercase tracking-[0.06em] text-ink/60">{photo ? "Missed something? Tap to add" : "Tap to add"}</p>
          <div className="flex flex-wrap gap-2">
            {missing.slice(0, 6).map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => addNamed(name)}
                className="min-h-10 rounded-full border-2 border-dashed border-ink/50 px-3 text-sm font-bold text-ink/85 active:bg-ink/10"
              >
                + {name}
              </button>
            ))}
          </div>
        </div>
        <form onSubmit={addObject} className="flex gap-2">
          <input
            value={newObject}
            onChange={(event) => setNewObject(event.target.value)}
            placeholder="Or type anything else"
            maxLength={30}
            className="min-h-12 flex-1 rounded-2xl bg-paper px-4 text-ink outline-none ring-2 ring-ink placeholder:text-ink/50 focus:ring-riso"
          />
          <Button type="submit" variant="ghost" className="min-h-12 px-5 text-base">
            Add
          </Button>
        </form>
        <div className="pt-1">
          {enoughObjects(objects) && fewObjects(objects) ? (
            <p className="mb-3 rounded-2xl bg-sun/30 px-4 py-3 text-sm text-ink">{FEW_OBJECTS_TIP}</p>
          ) : null}
          <Button className="w-full" disabled={!enoughObjects(objects)} onClick={() => setPhase("setup")}>
            Looks right
          </Button>
          {objects.length && !enoughObjects(objects) ? (
            <p className="mt-2 text-center text-sm text-ink/70">{TOO_FEW_OBJECTS}</p>
          ) : null}
        </div>
      </Screen>
    );
  }

  if (phase === "scanning") {
    return (
      <Screen className="items-center justify-center gap-6 text-center">
        {photo ? (
          <div className="relative w-full overflow-hidden rounded-[28px] ring-2 ring-ink/20">
            <img src={photo} alt="Your table" className="aspect-[4/5] w-full object-cover" />
            <div className="shimmer absolute inset-0 opacity-60" />
          </div>
        ) : null}
        <div>
          <Eyebrow>Looking at your table</Eyebrow>
          <p className="mt-2 font-display text-3xl font-extrabold">Counting coins, sizing up cups…</p>
        </div>
        <Waiting seconds={12} steps={["Finding every piece", "Checking what's safe to play with"]} />
      </Screen>
    );
  }

  return (
    <Screen tabs className="gap-5 [@media(max-height:820px)]:gap-3">
      <ShowTabs side="table" />
      <div className="flex min-h-11 items-center justify-between gap-2">
        <span className="font-display text-2xl font-extrabold tracking-tight">Rulette</span>
        <div className="flex items-center gap-2">
          {badge}
          <Link
            href="/settings"
            aria-label="Settings"
            className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink text-ink active:bg-ink/10"
          >
            <Icon name="gear" size={20} />
          </Link>
        </div>
      </div>
      <Tilt className="relative mx-auto mt-1 w-full max-w-[min(340px,calc(100dvh-470px))]" rest={16}>
        <div className="preserve-3d relative">
        <img
          src={SAMPLE_TABLE_PHOTO}
          alt="A table with coins, a key, a pen, an eraser and a steel cup, ready to become a game"
          className="deal aspect-[16/10] w-full rotate-[-3deg] rounded-[22px] object-cover card-shadow"
          style={{ transform: "translateZ(0px)" }}
        />
        <div
          className="absolute -right-2 -top-4 rounded-2xl bg-paper px-3 py-2 text-ink card-shadow"
          style={{ transform: "translateZ(60px) rotate(6deg)" }}
        >
          <p className="text-[9px] font-bold font-mono uppercase tracking-[0.06em] text-riso">Trading</p>
          <p className="font-display text-sm font-extrabold leading-tight">Swap Shop</p>
        </div>
        <div
          className="absolute -bottom-5 -left-2 rounded-2xl bg-sun px-3 py-2 text-ink card-shadow"
          style={{ transform: "translateZ(90px) rotate(-5deg)" }}
        >
          <p className="text-[9px] font-bold font-mono uppercase tracking-[0.06em]">Twist card</p>
          <p className="font-display text-sm font-extrabold leading-tight">Cap first!</p>
        </div>
        <div className="absolute -bottom-9 -right-3" style={{ transform: "translateZ(110px)" }}>
          <Rulo mood="idle" style={settings.referee} size={104} />
        </div>
      </div>
      </Tilt>
      <div className="mt-10 [@media(max-height:760px)]:mt-12">
        <h1 className="font-display text-[48px] font-black leading-[0.92] tracking-tight [@media(max-height:760px)]:text-[40px]">
          Empty your
          <br />
          <span className="italic text-riso">pockets.</span>
        </h1>
        <p className="mt-3 text-lg leading-snug text-ink/80 [@media(max-height:760px)]:mt-2 [@media(max-height:760px)]:text-base">
          Snap the stuff on your table. Pick from three brand-new games. Rulo referees.
        </p>
        <div className="mt-3 flex flex-wrap gap-2 text-sm font-bold [@media(max-height:760px)]:hidden">
          {(
            [
              ["camera", "Snap"],
              ["cards", "Pick a game"],
              ["mic", "Ask the referee"],
            ] as const
          ).map(([icon, step]) => (
            <span key={step} className="flex items-center gap-1.5 rounded-full bg-paper px-3 py-1.5 ring-2 ring-ink">
              <Icon name={icon} size={16} className="text-riso" />
              {step}
            </span>
          ))}
        </div>
      </div>
      {saved && !error ? (
        <button
          type="button"
          onClick={resume}
          className="deal print-box flex min-h-16 items-center justify-between gap-3 rounded-2xl bg-paper px-4 py-3 text-left"
        >
          <span className="min-w-0">
            <span className="block text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-riso">Game in progress</span>
            <span className="block truncate font-display text-lg font-bold">{saved.game.name}</span>
            <span className="block text-sm text-ink/70">
              Round {saved.round} of {saved.game.rounds} · {saved.players.filter(Boolean).length || saved.scores.length} players
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-sun px-4 py-2 font-display font-extrabold text-ink">Resume</span>
        </button>
      ) : null}
      {error ? <ErrorNote message={error} onDismiss={() => setError(null)} action={errorAction} /> : null}
      <div className="mt-auto grid gap-3">
        <label className="print-button inline-flex min-h-16 cursor-pointer items-center justify-center gap-2 rounded-2xl bg-riso px-6 font-display text-xl font-black text-paper">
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
        <div className="flex items-center gap-3">
          <Button variant="ghost" className="min-h-12 flex-1 whitespace-nowrap px-3 text-base" onClick={typeObjects}>
            Type your objects
          </Button>
          <button type="button" onClick={pickSampleTable} className="min-h-12 whitespace-nowrap px-1 text-sm font-bold text-ink/70 underline underline-offset-4">
            Sample table
          </button>
        </div>
      </div>
    </Screen>
  );
}
