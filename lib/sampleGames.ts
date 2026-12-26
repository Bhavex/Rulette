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

const POINTS = {
  rounds: 3,
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
};

export const SAMPLE_GAMES: Game[] = [
  {
    ...POINTS,
    name: "Tumble Tower",
    hook: "Build one tower together, and don't be the one who drops it.",
    mechanic: "stack_and_balance",
    setup: [
      "Turn the steel cup upside down in the middle. This is the bottom of the tower.",
      "Put the 4 coins, the bottle cap and the eraser next to it.",
    ],
    rules: [
      "On your turn, put one coin, the bottle cap or the eraser on top of the tower.",
      "If the tower stays up, you get 1 point. The bottle cap gives you 2 points.",
      "If anything falls, you lose 1 point and the round ends.",
      "The round also ends when everything is on the tower.",
    ],
    whatIf: [
      "A coin falls off the table while you stack it? That counts as a fall.",
      "You have no points and drop it? You stay at 0.",
      "Next round? Take the tower apart, and the next player goes first.",
    ],
    judgedBy: "Look at whether everything is still on the tower or something has fallen.",
    objectRoles: [
      { object: "steel cup", role: "The bottom of the tower" },
      { object: "coin", role: "Easy to stack" },
      { object: "bottle cap", role: "Wobbly, but gives 2 points" },
      { object: "eraser", role: "The big one to balance" },
    ],
    twists: [
      { title: "Cap first", effect: "This round, the bottle cap must go on the cup before anything else." },
      { title: "Two towers", effect: "This round, the eraser starts a second tower next to the cup. Build on either one." },
      { title: "Double trouble", effect: "This round, put two things on the tower each turn." },
    ],
  },
  {
    ...POINTS,
    name: "Swap Shop",
    hook: "Take the key, and hope nobody swaps it away from you.",
    mechanic: "trading",
    setup: [
      "Put the 4 coins, the house key, the pen, the eraser and the bottle cap in the middle.",
    ],
    rules: [
      "On your turn, take one thing from the middle, or swap one of yours with another player.",
      "They can't say no, but they can't swap the same two things straight back.",
      "The round ends when everyone has had 2 turns.",
      "Now count what you have. The key gives you 3 points and the pen gives you 2.",
      "Everything else gives you 1 point each.",
    ],
    whatIf: [
      "Nothing left in the middle? Swap with another player, or skip your turn.",
      "Next round? Put everything back in the middle, and the next player goes first.",
    ],
    judgedBy: "Look at what is in front of each player.",
    objectRoles: [
      { object: "house key", role: "Gives 3 points" },
      { object: "pen", role: "Gives 2 points" },
      { object: "coin", role: "Gives 1 point each" },
      { object: "eraser", role: "Gives 1 point" },
      { object: "bottle cap", role: "Gives 1 point" },
    ],
    twists: [
      { title: "Coin rush", effect: "This round, every coin gives 3 points." },
      { title: "Pen power", effect: "This round, the pen gives 5 points." },
      { title: "Extra turn", effect: "This round, everyone gets 3 turns." },
    ],
  },
  {
    ...POINTS,
    name: "Grab the Key",
    hook: "Heads? Grab it. Tails? Don't you dare.",
    mechanic: "speed_and_reaction",
    setup: [
      "Put the house key in the middle, where everyone can reach it.",
      "Give one coin to the first player.",
    ],
    rules: [
      "Everyone puts one hand flat on the table. The player with the coin flips it onto the table.",
      "If it lands on heads, grab the key. The first to get it gets 1 point.",
      "If you grab the key on tails, you lose 1 point.",
      "Pass the coin to the next player. The round ends when everyone has flipped once.",
    ],
    whatIf: [
      "Two players grab it? Whoever has more of the key in their hand gets the point.",
      "The coin falls off the table? Flip it again.",
      "You have no points and grab on tails? You stay at 0.",
    ],
    judgedBy: "Look at which side of the coin is up and who is holding the key.",
    objectRoles: [
      { object: "house key", role: "What you grab" },
      { object: "coin", role: "Tells you when to grab" },
    ],
    twists: [
      { title: "Tails up", effect: "This round, grab on tails and leave the key on heads." },
      { title: "Two coins", effect: "This round, flip two coins and grab only if both are heads." },
      { title: "Double or nothing", effect: "This round, a right grab gives 2 points and a wrong grab loses 2." },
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
  if (names.length < 2) return "Sit around the table and take turns going left.";
  return `Take turns in this order: ${names.join(", ")}.`;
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
  const rule = bestMatch(question, [...request.houseRules, ...game.rules, ...(game.whatIf ?? []), ...(activeTwist ? [activeTwist.effect] : [])]);
  if (rule) return ruling(`The card says: ${rule}`);
  if (has(/\b(score|scoring|points?)\b/)) return ruling(`Tap ${game.scoreUnit} onto the scoreboard as you go. ${game.winCondition}`);
  if (has(/\b(fall|fell|fallen|drop|dropped|count|counts|judge|decide|close|tie)\b/)) return ruling(game.judgedBy);
  return ruling("The card doesn't cover that, so keep it simple: follow the closest rule, and replay the turn if you can't agree.");
}
