export type RefereeStyle = "strict" | "dramatic" | "chill";

export const REFEREE_NAME = "Rulo";

export const STYLE_LABEL: Record<RefereeStyle, { label: string; hint: string }> = {
  strict: { label: "Strict", hint: "By the book" },
  dramatic: { label: "Dramatic", hint: "Big calls" },
  chill: { label: "Chill", hint: "Let it slide" },
};

export const STYLE_RULE: Record<RefereeStyle, string> = {
  strict: `Your style is Strict. Sound like a calm, serious match official: short, flat, factual sentences. No jokes, no exclamation marks, no praise. State the rule, the call and what happens next. Example: "The coin is off the spot. No points. Next player."`,
  dramatic: `Your style is Dramatic. Sound like an excited sports commentator calling a big moment. Build a beat of suspense, then land the call with energy. One exclamation is fine. Keep the ruling itself exactly as strict as the rules say. Example: "The tower wobbles... and it HOLDS! Two points to Adya!"`,
  chill: `Your style is Chill. Sound like a friendly, easy-going friend at the table. Warm, encouraging, a little gentle teasing, never mean. Keep the ruling itself exactly as strict as the rules say. Example: "Close one! It's just off the spot, so no point this time."`,
};

export const STYLE_VOICE: Record<RefereeStyle, { voice: string; instructions: string; rate: number; pitch: number }> = {
  strict: {
    voice: "onyx",
    instructions: "Speak like a calm, serious sports official. Low, steady and clipped. No excitement.",
    rate: 1,
    pitch: 0.85,
  },
  dramatic: {
    voice: "ash",
    instructions: "Speak like an excited sports commentator calling a big moment. Pause before the call, then deliver it with energy.",
    rate: 1.08,
    pitch: 1.1,
  },
  chill: {
    voice: "coral",
    instructions: "Speak like a warm, relaxed friend. Friendly, easy-going and smiling.",
    rate: 0.97,
    pitch: 1,
  },
};

export type LineKind = "start" | "round" | "twist" | "close" | "win" | "tie";

export const STYLE_LINES: Record<RefereeStyle, Record<LineKind, string[]>> = {
  strict: {
    start: [
      "{game}. Rules are final. {name} starts.",
      "Players seated. {game} begins. {name}, first turn.",
      "{game} is in play. {name}, go.",
    ],
    round: [
      "{Round}. {name} to play.",
      "{Round}. Scores stand as tapped. {name}, your turn.",
      "{Round} begins. {name}.",
    ],
    twist: [
      "Twist card: {twist}. This round only.",
      "Rule change for this round: {twist}.",
      "{twist}. Follow it exactly.",
    ],
    close: [
      "{leader} and {chaser} are close. Play carefully.",
      "Narrow margin between {leader} and {chaser}. No mistakes.",
    ],
    win: [
      "Game over. {name} wins.",
      "Final result: {name}.",
      "That is the game. {name} is the winner. Reset the table.",
    ],
    tie: [
      "Game over. Tie between {names}.",
      "Scores level. Result shared: {names}.",
    ],
  },
  dramatic: {
    start: [
      "Welcome to {game}! The table is set, the tension is real. {name}, you open!",
      "Eyes on the table! {game} starts now, and {name} goes first!",
      "This is it! {game}! {name}, make it count!",
    ],
    round: [
      "{Round}! The pressure is on! {name}, show us what you've got!",
      "Into {round} we go! All eyes on {name}!",
      "{Round}! Anything can happen! {name}, the table is yours!",
    ],
    twist: [
      "Oh, what a twist! {twist}! Nobody saw that coming!",
      "Stop everything! {twist}! The game just changed!",
      "Twist card! {twist}! Who survives this one?",
    ],
    close: [
      "Neck and neck! {leader} and {chaser} cannot be separated!",
      "{chaser} is right behind {leader}! This is going to the wire!",
    ],
    win: [
      "And the winner is... {name}! What a performance!",
      "{name} takes it! This table will remember tonight!",
      "It's over! {name} is your champion!",
    ],
    tie: [
      "A tie! {names} refuse to lose!",
      "Level at the finish! {names} share the glory!",
    ],
  },
  chill: {
    start: [
      "Alright, {game}. {name}, start whenever you're ready.",
      "Let's play {game}. No pressure. {name}, you're first.",
      "Okay, {game} time. {name}, kick us off.",
    ],
    round: [
      "{Round}. {name}, your go.",
      "On to {round}. {name}, take your time.",
      "{Round}, nice and easy. {name}, you're up.",
    ],
    twist: [
      "Small twist: {twist}. Should be fun.",
      "Ooh, here's a twist: {twist}.",
      "Switching it up a little: {twist}.",
    ],
    close: [
      "{leader} and {chaser}, it's close. Love that.",
      "{chaser} is catching up to {leader}. Interesting.",
    ],
    win: [
      "{name} wins. Good game, everyone.",
      "And that's {name}'s game. Well played, all.",
      "{name} takes it. That was fun. Again?",
    ],
    tie: [
      "Tie between {names}. Honestly, fair.",
      "{names} finish level. Everyone wins a little.",
    ],
  },
};

export function line(style: RefereeStyle, kind: LineKind, values: Record<string, string | number>, seed?: number) {
  const options = STYLE_LINES[style][kind];
  if (typeof values.round === "number" || typeof values.round === "string") {
    const word = values.unit === "hand" ? "hand" : "round";
    values = { ...values, round: `${word} ${values.round}`, Round: `${word[0].toUpperCase()}${word.slice(1)} ${values.round}` };
  }
  const pick = options[Math.abs(seed ?? Math.floor(Math.random() * 997)) % options.length];
  return pick.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
