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
      "Use one hand only and never touch what is already on the tower.",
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
      { object: "pen", role: "Turn pointer: hand it to the next player" },
      { object: "house key", role: "Goes to whoever caused the last collapse, as a warning" },
    ],
    twists: [
      { title: "Wrong hand", effect: "This round, everyone stacks with their other hand." },
      { title: "Blindfold builder", effect: "Close your eyes while placing; the player on your left guides you with words." },
      { title: "Double trouble", effect: "Each turn, place two items instead of one." },
    ],
  },
  {
    name: "The Coin Smuggler",
    hook: "One player hides the coin. Everyone else has one question to catch them lying.",
    mechanic: "bluff_and_hide",
    rounds: 5,
    setup: [
      "Place the steel cup and the bottle cap upside down on the table.",
      "Pick a Smuggler; everyone else closes their eyes.",
    ],
    rules: [
      "The Smuggler hides one coin under the cup, under the cap or in a closed fist, then says ready.",
      "Each player asks the Smuggler one yes-or-no question; the Smuggler may lie once.",
      "Everyone points at their guess at the same time.",
      "Reveal: correct guessers score 1, and the Smuggler scores 1 per wrong guess.",
      "The Smuggler role passes to the left.",
    ],
    winCondition: "The player with the most points after the last round wins.",
    scoreUnit: "points",
    lowestWins: false,
    judgedBy: "After the reveal, Snap to settle confirms where the coin really is.",
    objectRoles: [
      { object: "coin", role: "The smuggled goods" },
      { object: "steel cup", role: "Hiding spot one" },
      { object: "bottle cap", role: "Hiding spot two" },
      { object: "house key", role: "Marks the current Smuggler" },
      { object: "pen", role: "Pass it around: only the holder may ask a question" },
      { object: "eraser", role: "Spare hiding spot for the Silent round twist" },
    ],
    twists: [
      { title: "Two coins", effect: "The Smuggler hides two coins in different spots. Find both to score." },
      { title: "Truth serum", effect: "The Smuggler cannot lie this round." },
      { title: "Silent round", effect: "No questions. Guess on instinct alone, and the eraser becomes a hiding spot." },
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
      "The referee calls out words; the trigger word is cup.",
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
      { object: "bottle cap", role: "Penalty cap: a wrong grab sits under it for one call" },
      { object: "eraser", role: "Tiebreaker: the next fastest hand flips it" },
    ],
    twists: [
      { title: "Trigger swap", effect: "The trigger word is now pen." },
      { title: "Weak hand", effect: "Grab with your weaker hand only." },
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

export function demoGame(pitchName: string | undefined, avoid: string[], rounds: number): Game {
  const pick =
    SAMPLE_GAMES.find((game) => game.name === pitchName) ??
    SAMPLE_GAMES.find((game) => !avoid.includes(game.name)) ??
    SAMPLE_GAMES[0];
  return { ...pick, rounds };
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
