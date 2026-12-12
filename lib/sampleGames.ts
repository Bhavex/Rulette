import type { Game, TableObject } from "./types";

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

export const DEMO_RULINGS = [
  "Fair question. The rule says one hand only, so no, you can't steady the cup. Play on.",
  "That counts as a fall. Anything that touches the table is debt.",
  "Yes, you may go again, but only once per round. I've added it as a house rule.",
  "Too close to call from here. Quick tiebreak: both of you redo the turn.",
];

export const DEMO_QUESTION = "Can I use both hands if the tower is wobbling?";
