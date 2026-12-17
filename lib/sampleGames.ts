import type { Game, Pitch, RefereeRequest, Ruling, TableObject } from "./types";

export const SAMPLE_TABLE_PHOTO = "/sample-table.svg";

export const DEMO_OBJECTS: TableObject[] = [
  { name: "coin", count: 4, traits: ["flip", "stack", "slide", "flick", "spin", "hide"], safe: true },
  { name: "steel cup", count: 1, traits: ["contain", "hide", "balance"], safe: true },
  { name: "bottle cap", count: 1, traits: ["flick", "slide", "flip", "contain"], safe: true },
  { name: "eraser", count: 1, traits: ["stack", "slide", "balance"], safe: true },
  { name: "pen", count: 1, traits: ["roll", "spin", "balance"], safe: true },
  { name: "house key", count: 1, traits: ["slide", "hide"], safe: true },
];

export const SAMPLE_GAMES: Game[] = [
  {
    name: "Tower of Debt",
    hook: "Stack your luck on the cup. Whoever topples the tower collects the wreckage.",
    mechanic: "stack_and_balance",
    rounds: 3,
    setup: [
      "Turn the steel cup upside down in the middle of the table.",
      "Put the coins, the bottle cap and the eraser in a pile next to it.",
    ],
    rules: [
      "On your turn, take one item from the pile and place it on top of the tower.",
      "A piece falls if it is down when the next player starts their turn.",
      "Anything that falls off goes in front of you as debt.",
      "When the pile is empty, the round ends and the tower is rebuilt.",
    ],
    winCondition: "After the last round, the player with the fewest debt items wins.",
    scoreUnit: "debt",
    lowestWins: true,
    judgedBy: "Snap to settle checks whether the tower is standing and which items have fallen.",
    objectRoles: [
      { object: "steel cup", role: "The base of the tower" },
      { object: "coin", role: "Easy tower pieces" },
      { object: "bottle cap", role: "The wobbly piece" },
      { object: "eraser", role: "The heavy piece" },
    ],
    twists: [
      { title: "Cap first", effect: "This round, the bottle cap must be the first item placed on the cup." },
      { title: "Two towers", effect: "This round, the eraser starts a second tower beside the cup; place each item on either tower." },
      { title: "Double trouble", effect: "Each turn, place two items instead of one." },
    ],
  },
  {
    name: "Swap Shop",
    hook: "Grab a coin or steal the key: you score whatever sits in front of you.",
    mechanic: "trading",
    rounds: 5,
    setup: [
      "Put the 4 coins in the steel cup as the bank.",
      "Deal the house key, pen, eraser and bottle cap out one at a time, going left.",
    ],
    rules: [
      "On your turn, take one coin from the cup or make one swap.",
      "Pieces score: key 3, pen 2, eraser 1, bottle cap 0, coin 1.",
      "To swap, trade one of your pieces for any piece another player holds.",
      "You cannot take back a piece that was just taken from you.",
      "After two turns each, score what is in front of you, then redeal.",
    ],
    winCondition: "The player with the most points after the last round wins.",
    scoreUnit: "points",
    lowestWins: false,
    judgedBy: "Snap to settle shows which pieces and coins sit in front of each player.",
    objectRoles: [
      { object: "coin", role: "Worth 1 each, taken from the bank" },
      { object: "house key", role: "The prize piece, worth 3" },
      { object: "pen", role: "Worth 2" },
      { object: "eraser", role: "Worth 1" },
      { object: "bottle cap", role: "Worth 0: the piece nobody wants" },
      { object: "steel cup", role: "The bank" },
    ],
    twists: [
      { title: "Swap tax", effect: "Every swap now costs one coin, paid back into the cup." },
      { title: "Hot key", effect: "The house key is worth minus 2 this round." },
      { title: "Lock it", effect: "Put one of your coins on a piece to lock it. Nobody can swap for a locked piece." },
    ],
  },
  {
    name: "Grab the Key",
    hook: "The key sits in the middle. Grab it on the trigger word, and only on the trigger word.",
    mechanic: "speed_and_reaction",
    rounds: 5,
    setup: [
      "Put the house key in the middle, the same distance from everyone.",
      "Put the coins in a bank next to the steel cup.",
    ],
    rules: [
      "Everyone keeps one hand flat on the table, next to the key.",
      "The pen holder calls out words; the trigger word is cup.",
      "First hand on the key after cup takes a coin from the bank.",
      "Grab on any other word and you put a coin back.",
      "Hands flat again before the next call.",
    ],
    winCondition: "Whoever holds the most coins after the last round wins.",
    scoreUnit: "coins",
    lowestWins: false,
    judgedBy: "Snap to settle shows whose hand is on the key.",
    objectRoles: [
      { object: "house key", role: "The prize everyone grabs for" },
      { object: "coin", role: "Points" },
      { object: "steel cup", role: "The bank" },
      { object: "pen", role: "The caller's wand: whoever holds it calls the words" },
    ],
    twists: [
      { title: "Trigger swap", effect: "The trigger word is now pen." },
      { title: "Far key", effect: "This round, the key sits at the table edge farthest from the pen holder." },
      { title: "Double or nothing", effect: "Right grabs win two coins; wrong grabs lose two." },
    ],
  },
];

export function pitchOf(game: Game): Pitch {
  return {
    name: game.name,
    hook: game.hook,
    mechanic: game.mechanic,
    howItPlays: game.rules[0] ?? game.hook,
    objectsUsed: [...new Set(game.objectRoles.map((role) => role.object))],
  };
}

export function demoPitches(avoid: string[]): Pitch[] {
  const fresh = SAMPLE_GAMES.filter((game) => !avoid.includes(game.name));
  return (fresh.length ? fresh : SAMPLE_GAMES).map(pitchOf);
}

export function demoGame(pitchName: string | undefined, avoid: string[], rounds: number, players: string[]): Game {
  const pick =
    SAMPLE_GAMES.find((game) => game.name === pitchName) ??
    SAMPLE_GAMES.find((game) => !avoid.includes(game.name)) ??
    SAMPLE_GAMES[0];
  return { ...pick, rounds, setup: [seating(players), ...pick.setup] };
}

function seating(players: string[]) {
  const names = players.filter((name) => name.trim());
  if (names.length < 2) return "Sit round the table. Your pile stays in front of you.";
  return `Sit in this order going round the table: ${names.join(", ")}. Your pile stays in front of you, called by your name, like "${names[0]}'s pile".`;
}

export const DEMO_QUESTION = "Who's winning right now?";

const STOP_WORDS = new Set(
  "a about allowed also an and any are at be both but by can could do does for from get go got how i if in is it its just me my of okay on or our should so that the their them then there this to up us use using we what when where which who why will with would you your".split(
    " ",
  ),
);

const SYNONYMS: Record<string, string> = { steady: "touch", hold: "touch", support: "touch", fix: "touch" };

function words(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    .map((word) => SYNONYMS[word] ?? word.replace(/([^s])s$/, "$1"));
}

function bestMatch(question: string, lines: string[]) {
  const asked = new Set(words(question));
  let best = { line: "", hits: 0 };
  for (const line of lines) {
    const hits = new Set(words(line).filter((word) => asked.has(word))).size;
    if (hits > best.hits) best = { line, hits };
  }
  return best.hits ? best.line : "";
}

function standings({ game, players, scores }: RefereeRequest) {
  const values = players.map((_, index) => scores[index] ?? 0);
  if (values.every((value) => value === 0)) return `Nobody has any ${game.scoreUnit} yet. ${game.winCondition}`;
  const best = game.lowestWins ? Math.min(...values) : Math.max(...values);
  const leaders = players.filter((_, index) => values[index] === best);
  const lead = leaders.length > 1 ? `${leaders.join(" and ")} are tied` : `${leaders[0]} is ahead`;
  return `${lead} with ${best} ${game.scoreUnit}. ${game.lowestWins ? "Fewest wins, so stay careful." : "Keep pushing."}`;
}

export function demoRuling(request: RefereeRequest): Ruling {
  const { game, question, activeTwist, round } = request;
  const text = question.toLowerCase();
  const has = (pattern: RegExp) => pattern.test(text);
  const ruling = (answer: string, confident = true, houseRule = ""): Ruling => ({ ruling: answer, confident, houseRule });

  if (request.photo) return ruling(`From the photo I'd check this: ${game.judgedBy} It's too close to call here, so replay the turn.`, false);
  if (has(/\bwho\b.*\b(winning|leading|ahead|losing)\b|\b(standings?|scoreboard)\b/)) return ruling(standings(request));
  if (has(/\b(win|wins|winner|won)\b/)) return ruling(`To win: ${game.winCondition}`);
  if (has(/\btwists?\b/))
    return ruling(activeTwist ? `The twist this round is ${activeTwist.title}: ${activeTwist.effect}` : "No twist this round. Play it straight.");
  if (has(/\b(rounds?|left|how long|last)\b/)) return ruling(`This is round ${round} of ${game.rounds}.`);
  if (has(/\b(set ?up|start|begin)\b/)) return ruling(`Setup: ${game.setup.join(" ")}`);
  if (has(/\b(again|redo|retry|miss|missed|another go)\b/))
    return ruling("Yes, you may go again, but only once per round. I've added that as a house rule.", true, "A player who misses may go again once per round.");
  const rule = bestMatch(question, [...request.houseRules, ...game.rules, ...(activeTwist ? [activeTwist.effect] : [])]);
  if (rule) return ruling(`The card says: ${rule}`);
  if (has(/\b(score|scoring|points?)\b/)) return ruling(`Tap ${game.scoreUnit} onto the scoreboard as you go. ${game.winCondition}`);
  if (has(/\b(fall|fell|fallen|drop|dropped|count|counts|judge|decide|close|tie)\b/)) return ruling(game.judgedBy);
  return ruling("The card doesn't cover that, so keep it simple: follow the closest rule, and replay the turn if you can't agree.");
}
