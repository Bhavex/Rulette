import type { Game } from "./types";

const FLICK_EXAMPLE: Game = {
  name: "Card Landing",
  hook: "Flick your coins onto the cards, and go for the far card if you dare.",
  mechanic: "flick_and_aim",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Your score pile sits in front of you.",
    "Each player takes 2 coins to flick. Put 10 more coins in a bank beside the eraser.",
    "Lay 2 playing cards face up in a line from the eraser: the near card one hand away, the far card two hands away.",
  ],
  rules: [
    "On your turn, flick one of your coins from the eraser toward a card.",
    "Coin overlapping the near card: put it and 1 bank coin in your pile.",
    "Coin overlapping the far card: put it and 2 bank coins in your pile.",
    "Missed or off-table coins go to the bank; an empty bank pays nothing.",
    "After two flicks each, score a point per coin in your pile, then reset.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows whether a flicked coin overlaps the near card, the far card or neither, and how many coins sit in each player's pile.",
  objectRoles: [
    { object: "coin", role: "The flicked pieces and the score: every coin in your pile is a point" },
    { object: "playing card", role: "The targets: the near card pays 1 coin, the far card pays 2" },
    { object: "eraser", role: "The line every flick starts from" },
  ],
  twists: [
    { title: "Far only", effect: "This round the near card pays nothing, so only the far card scores." },
    { title: "Long shot", effect: "Move the eraser back one hand before anyone flicks this round." },
    { title: "Steal shot", effect: "Landing on the far card takes 1 coin from a rival's pile instead of the bank." },
  ],
};

const STACK_EXAMPLE: Game = {
  name: "Wobble Bank",
  hook: "Build towers out of pocket change, and sneak the wobbly pieces onto your rivals' towers.",
  mechanic: "stack_and_balance",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Each of you puts 1 coin in front of you as your tower's base.",
    "Put 6 more coins, 2 bottle caps and the eraser in the middle as the supply.",
  ],
  rules: [
    "On your turn, take one supply piece and place it on any tower.",
    "A piece counts if still standing when the next player starts their turn.",
    "If a tower falls, every piece above its base goes back to the supply.",
    "Each player takes two turns; an empty supply ends the round early.",
    "Round end: a point per piece on your standing tower, eraser two; then reset.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows which towers are standing and how many pieces sit on each player's tower.",
  objectRoles: [
    { object: "coin", role: "Tower bases and steady pieces worth one point each" },
    { object: "bottle cap", role: "Slippery pieces to make a rival's tower wobble" },
    { object: "eraser", role: "Heavy piece worth two points if it stays up" },
  ],
  twists: [
    { title: "Cap bonus", effect: "Each bottle cap on a standing tower scores 2 points this round." },
    { title: "Build your own", effect: "You may only place pieces on your own tower." },
    { title: "Heavy load", effect: "Each turn, place two pieces, one after the other." },
  ],
};

const BLUFF_EXAMPLE: Game = {
  name: "Cup Count",
  hook: "Hide coins under the cup and dare your rival to guess how many.",
  mechanic: "bluff_and_hide",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Your score pile sits in front of you. Asha hides first.",
    "Each player takes 3 coins. Stand the steel cup upside down in the middle; if it tips over before the guess, hide again.",
    "Put 10 more coins in a bank beside the cup. Each round starts with empty piles, and an empty bank pays nothing.",
  ],
  rules: [
    "Guesser shuts their eyes; the hider puts 0 to 3 coins under the cup.",
    "The guesser sets 0 to 3 coins beside the cup as their guess.",
    "Lift the cup. Same count: the guesser puts 2 bank coins in their pile.",
    "Different count: the hider puts 1 bank coin in their pile.",
    "Return used coins and swap roles; after both hide, each pile coin scores 1.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows how many coins sat under the lifted cup, how many the guesser set beside it, and how many coins are in each player's pile.",
  objectRoles: [
    { object: "steel cup", role: "Hides the coins until it is lifted" },
    { object: "coin", role: "Hidden coins, placed guesses and the score piles" },
  ],
  twists: [
    { title: "Big hide", effect: "This round the hider may hide 0 to 5 coins, and the guesser may set 0 to 5." },
    { title: "Close enough", effect: "A guess one coin off also pays the guesser 1 bank coin." },
    { title: "Peek price", effect: "Before guessing, the guesser may pay 1 pile coin to the bank to tilt the cup and peek." },
  ],
};

const MEMORY_EXAMPLE: Game = {
  name: "Pair Raid",
  hook: "Remember where the pairs hide, and grab the cards with coins piled on them.",
  mechanic: "memory",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Your score pile sits in front of you.",
    "Each round, shuffle 8 playing cards that make 4 same-number pairs and lay them face down in 2 rows of 4.",
    "Put 6 coins in the middle.",
  ],
  rules: [
    "On your turn, flip any two face-down cards face up.",
    "Same number: put both cards, and any coins on them, in your pile.",
    "Different numbers: flip both back and put a middle coin on one of them.",
    "With no middle coins left, place none; a bumped card goes back face down.",
    "After two turns each, score a point per card and coin in your pile.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows whether the two face-up cards share a number and how many cards and coins sit in each player's pile.",
  objectRoles: [
    { object: "playing card", role: "The face-down pairs you must remember" },
    { object: "coin", role: "Bonus points that pile up on cards that were missed" },
  ],
  twists: [
    { title: "Double coin", effect: "A miss puts a middle coin on both cards instead of one." },
    { title: "Three flips", effect: "Flip three cards on your turn; any two with the same number score." },
    { title: "Shuffle hands", effect: "Before each turn, the player on your left swaps two face-down cards." },
  ],
};

const SPEED_EXAMPLE: Game = {
  name: "Picture Snatch",
  hook: "Flip, spot a picture card, and grab the eraser before anyone else.",
  mechanic: "speed_and_reaction",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Your score pile sits in front of you.",
    "Put the eraser in the middle, an equal reach from everyone, with 8 coins in a bank beside it.",
    "Each round, shuffle 10 playing cards into a face-down deck and start with empty piles. Asha holds the deck first.",
  ],
  rules: [
    "The deck holder flips the top card face up, away from themselves.",
    "Picture card: grab the eraser. Its holder puts 2 bank coins in their pile.",
    "Number card: the eraser holder moves 1 pile coin, if any, to the bank.",
    "Two hands on the eraser means nobody scores; an empty bank pays nothing.",
    "Pass the deck each flip; after 4 flips, score a point per pile coin.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows the face-up card, whose hand holds the eraser and how many coins sit in each player's pile.",
  objectRoles: [
    { object: "playing card", role: "The deck: a picture card means grab" },
    { object: "eraser", role: "The prize you grab, and the trap on a number card" },
    { object: "coin", role: "The bank and the score piles" },
  ],
  twists: [
    { title: "Aces too", effect: "Aces count as picture cards this round." },
    { title: "Big prize", effect: "A picture card pays the eraser holder 3 bank coins this round." },
    { title: "Reverse", effect: "Number cards are the grab cards and picture cards are the traps this round." },
  ],
};

const TRADING_EXAMPLE: Game = {
  name: "Pocket Market",
  hook: "Trade, raid and lock your pile to build the most coin-and-cap pairs.",
  mechanic: "trading",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Your pile sits in front of you.",
    "Each round starts with Asha holding 3 coins and 1 bottle cap, and Ravi holding 3 bottle caps and 1 coin.",
    "Put 2 coins, 2 bottle caps and the house key in the middle as the market.",
  ],
  rules: [
    "On your turn, trade one pile piece for one market or rival piece.",
    "Nobody may take from a pile that holds the house key.",
    "A piece that falls off the table goes to the market.",
    "After two turns each, score 2 points per coin-and-cap pair in your pile.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows which pieces sit in each player's pile, whose pile holds the house key and how many coin-and-cap pairs each pile makes.",
  objectRoles: [
    { object: "coin", role: "Half of every scoring pair" },
    { object: "bottle cap", role: "The other half of every scoring pair" },
    { object: "house key", role: "The lock: a pile holding it cannot be raided" },
  ],
  twists: [
    { title: "Market closed", effect: "This round you may only trade with a rival's pile." },
    { title: "Key thief", effect: "The house key can be taken like any other piece this round." },
    { title: "Double trade", effect: "Make two trades on each turn this round." },
  ],
};

const PUSH_YOUR_LUCK_EXAMPLE: Game = {
  name: "Flip or Fold",
  hook: "Keep flipping the bottle cap to grow the pot, but one bad landing wipes it out.",
  mechanic: "push_your_luck",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Your score pile sits in front of you.",
    "Each round, put all 12 coins in a bank in the middle, with the eraser beside it as the pot.",
    "Asha flips first with the bottle cap.",
  ],
  rules: [
    "On your turn, flip the bottle cap; flip again if it lands sideways.",
    "Open side up: move a bank coin onto the eraser, then flip or stop.",
    "Stop, or find the bank empty: move every eraser coin into your pile.",
    "Open side down or off the table: eraser coins return to the bank.",
    "After one turn each, score a point per coin in your pile.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows whether the bottle cap is open side up or down and how many coins sit on the eraser and in each player's pile.",
  objectRoles: [
    { object: "bottle cap", role: "The flip: open side up grows the pot, open side down busts it" },
    { object: "coin", role: "The pot and the score: coins on the eraser are at risk, coins in your pile are safe" },
    { object: "eraser", role: "The pot spot where coins wait until you stop" },
  ],
  twists: [
    { title: "Double up", effect: "Open side up moves two bank coins onto the eraser instead of one." },
    { title: "Three and out", effect: "You must stop after your third flip." },
    { title: "Bust and steal", effect: "When you bust, the next player puts the eraser coins in their pile instead of the bank." },
  ],
};

export const EXAMPLE_GAMES: Game[] = [
  FLICK_EXAMPLE,
  STACK_EXAMPLE,
  BLUFF_EXAMPLE,
  MEMORY_EXAMPLE,
  SPEED_EXAMPLE,
  TRADING_EXAMPLE,
  PUSH_YOUR_LUCK_EXAMPLE,
];
