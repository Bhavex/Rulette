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
    start: ["{game}. {name} starts.", "Players ready. {game} begins. {name} first.", "Rules are set. {name}, your turn."],
    round: ["{Round}. {name} to play.", "{Round}. Scores stand. {name} goes.", "{Round}. {name}, go."],
    twist: ["Twist in effect: {twist}. Play on.", "New rule this round: {twist}.", "{twist}. That applies now."],
    close: ["{leader} and {chaser} are level. Every point counts.", "One point separates {leader} and {chaser}."],
    win: ["Game over. {name} wins.", "Final result: {name} takes it.", "That's the game. {name} is the winner."],
    tie: ["Game over. It's a tie: {names}.", "Final result: a draw between {names}."],
  },
  dramatic: {
    start: [
      "Ladies and gentlemen, welcome to {game}! {name}, you're up first!",
      "The table is set, the crowd goes wild! {name} opens {game}!",
      "Here we go! {game} is LIVE and {name} takes the first shot!",
    ],
    round: [
      "{Round}! The pressure is ON! {name}, show us what you've got!",
      "Into {round} we go! All eyes on {name}!",
      "{Round}! Anything can happen now! {name}, it's yours!",
    ],
    twist: [
      "Oh, what a TWIST! {twist}! Nobody saw that coming!",
      "Hold everything! {twist}! The game just changed!",
      "Plot twist! {twist}! Let's see who handles the chaos!",
    ],
    close: ["Neck and neck! {leader} and {chaser} cannot be separated!", "Unbelievable! {leader} and {chaser} are trading blows!"],
    win: [
      "And the winner is... {name}! What a performance!",
      "{name} TAKES IT! History will remember this table!",
      "It's over! {name} is your champion!",
    ],
    tie: ["Can you believe it? A TIE! {names} share the glory!", "Nobody blinks! It ends level between {names}!"],
  },
  chill: {
    start: ["Alright, {game} time. {name}, you kick us off.", "Nice and easy. {name} goes first in {game}.", "Let's play {game}. {name}, whenever you're ready."],
    round: ["{Round}, no rush. {name}, your go.", "On to {round}. {name}, you've got this.", "{Round}. {name}, take your time."],
    twist: ["Little twist for you: {twist}. Have fun with it.", "Oh, this'll be good: {twist}.", "Switching it up a bit: {twist}."],
    close: ["{leader} and {chaser}, you two are close. Love to see it.", "Ooh, {leader} and {chaser} are basically tied. Nice."],
    win: ["{name} wins it. Good game, everyone.", "And {name} takes the game. Well played, all of you.", "{name} wins! That was fun."],
    tie: ["It's a tie between {names}. Honestly, fair.", "{names} finish level. Everybody wins a bit."],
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
