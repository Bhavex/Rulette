import type { Game } from "./types";

const POINTS = {
  rounds: 3,
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
};

const FLICK_EXAMPLE: Game = {
  ...POINTS,
  name: "Card Landing",
  hook: "Play it safe, or go for the far card?",
  mechanic: "flick_and_aim",
  setup: [
    "Put the eraser in front of Asha and Ravi. This is the start line.",
    "Lay one playing card one hand away from it, and another card two hands away.",
    "Asha and Ravi take 2 coins each.",
  ],
  rules: [
    "On your turn, flick one coin from the eraser towards the cards.",
    "If your coin stops on the near card, you get 1 point.",
    "If your coin stops on the far card, you get 2 points.",
    "Take turns. The round ends when both players have flicked 2 coins.",
  ],
  whatIf: [
    "Your coin is only touching the card? That counts.",
    "Your coin falls off the table? You get no points for it.",
    "Your coin touches both cards? Count the far card.",
  ],
  judgedBy: "Look at whether the flicked coin is touching the near card, the far card or no card.",
  objectRoles: [
    { object: "coin", role: "You flick these" },
    { object: "playing card", role: "The two targets" },
    { object: "eraser", role: "The start line" },
  ],
  twists: [
    { title: "Far only", effect: "This round, only the far card gives points." },
    { title: "Long shot", effect: "This round, move the eraser one hand further back." },
    { title: "Bonus card", effect: "This round, the near card gives 2 points and the far card gives 3." },
  ],
};

const STACK_EXAMPLE: Game = {
  ...POINTS,
  name: "Wobble Tower",
  hook: "Build one tower together, but don't be the one who drops it.",
  mechanic: "stack_and_balance",
  setup: [
    "Put the eraser flat in the middle. This is the bottom of the tower.",
    "Put 4 coins and 2 bottle caps next to it.",
  ],
  rules: [
    "On your turn, put one coin or bottle cap on top of the tower.",
    "If the tower stays up, you get 1 point.",
    "If anything falls, the round ends and the other player gets 1 point.",
    "The round also ends when all the pieces are on the tower.",
  ],
  whatIf: [
    "It wobbles but stays up? You still get the point.",
    "It falls after you let go? It still counts as your fall.",
    "More than 2 players? Everyone else gets 1 point when you drop it.",
  ],
  judgedBy: "Look at whether every piece is still on the tower or something has fallen.",
  objectRoles: [
    { object: "eraser", role: "The bottom of the tower" },
    { object: "coin", role: "Easy pieces to stack" },
    { object: "bottle cap", role: "Wobbly pieces that make the next turn harder" },
  ],
  twists: [
    { title: "Caps first", effect: "This round, the bottle caps must go on before any coin." },
    { title: "Cap bonus", effect: "This round, a bottle cap that stays up gives 2 points." },
    { title: "Two at a time", effect: "This round, put two pieces on the tower each turn." },
  ],
};

const BLUFF_EXAMPLE: Game = {
  ...POINTS,
  name: "Cup Count",
  hook: "How many coins are under the cup?",
  mechanic: "bluff_and_hide",
  setup: [
    "Turn the steel cup upside down in the middle.",
    "Asha and Ravi take 3 coins each.",
    "Asha hides first and Ravi guesses first.",
  ],
  rules: [
    "The guesser looks away. The hider puts 1, 2 or 3 coins under the cup.",
    "The guesser puts the same number of coins next to the cup as their guess.",
    "Lift the cup. If the numbers match, the guesser gets 2 points.",
    "If they don't match, the hider gets 1 point.",
    "Swap jobs. The round ends when both players have hidden once.",
  ],
  whatIf: [
    "The cup gets knocked over? Hide the coins again.",
    "The guesser wants to change the guess? Only before the cup is lifted.",
  ],
  judgedBy: "Count the coins that were under the cup and the coins next to it.",
  objectRoles: [
    { object: "steel cup", role: "Hides the coins" },
    { object: "coin", role: "What you hide and guess with" },
  ],
  twists: [
    { title: "Empty cup", effect: "This round, the hider can also hide 0 coins." },
    { title: "Close enough", effect: "This round, a guess that is one coin off gives the guesser 1 point." },
    { title: "Big reward", effect: "This round, a matching guess gives 3 points." },
  ],
};

const MEMORY_EXAMPLE: Game = {
  ...POINTS,
  name: "Pair Hunt",
  hook: "Remember the cards, and bet on it when you're sure.",
  mechanic: "memory",
  setup: [
    "Pick 6 playing cards that make 3 pairs. Mix them and lay them face down.",
    "Put 1 coin next to the cards.",
  ],
  rules: [
    "On your turn, turn over any two cards so everyone can see them.",
    "If the numbers match, take both cards and get 1 point.",
    "If they don't match, turn them face down again.",
    "Feeling sure? Put the coin on a card first: a match gives 2 points, a miss loses 1.",
    "The round ends when all the pairs are gone.",
  ],
  whatIf: [
    "A card gets flipped by accident? Turn it face down again.",
    "You have no points and lose your bet? You stay at 0.",
  ],
  judgedBy: "Look at whether the two face-up cards have the same number.",
  objectRoles: [
    { object: "playing card", role: "The hidden pairs" },
    { object: "coin", role: "Your bet when you feel sure" },
  ],
  twists: [
    { title: "Three cards", effect: "This round, turn over three cards on your turn." },
    { title: "Switch", effect: "This round, swap two face-down cards after every miss." },
    { title: "Double pairs", effect: "This round, every pair gives 2 points." },
  ],
};

const SPEED_EXAMPLE: Game = {
  ...POINTS,
  name: "Picture Snatch",
  hook: "Grab the eraser fast, but only on a picture card.",
  mechanic: "speed_and_reaction",
  setup: [
    "Put the eraser in the middle, where Asha and Ravi can both reach it.",
    "Mix 12 playing cards and put them face down in a stack.",
    "Asha turns the cards in the first round.",
  ],
  rules: [
    "Turn over the top card so everyone sees it at the same time.",
    "If it's a jack, queen or king, grab the eraser. First to get it gets 1 point.",
    "If you grab it on any other card, you lose 1 point.",
    "The round ends after 4 cards. Then the next player turns the cards.",
  ],
  whatIf: [
    "You both grab it? Whoever has more of it in their hand gets the point.",
    "You have no points and grab the wrong card? You stay at 0.",
  ],
  judgedBy: "Look at the face-up card and who is holding the eraser.",
  objectRoles: [
    { object: "playing card", role: "Tells you when to grab" },
    { object: "eraser", role: "What you grab" },
  ],
  twists: [
    { title: "Aces too", effect: "This round, grab on aces as well." },
    { title: "Red only", effect: "This round, grab only on red picture cards." },
    { title: "Opposite day", effect: "This round, grab on number cards and leave the picture cards." },
  ],
};

const TRADING_EXAMPLE: Game = {
  ...POINTS,
  name: "Pocket Market",
  hook: "Swap your way to the most pairs, and break up theirs.",
  mechanic: "trading",
  setup: [
    "Asha takes 3 coins and 1 bottle cap. Ravi takes 1 coin and 3 bottle caps.",
    "Put 2 coins and 2 bottle caps in the middle. This is the shop.",
  ],
  rules: [
    "On your turn, swap one of your pieces with the shop or with another player.",
    "They can't say no, but you can't swap back the piece they just took.",
    "The round ends when both players have swapped twice.",
    "One coin and one bottle cap make a pair. Get 1 point for each pair you have.",
  ],
  whatIf: [
    "Don't want to swap? You can skip your turn.",
    "Next round? Put everything back like the start, and the other player goes first.",
  ],
  judgedBy: "Count the coins and bottle caps in front of each player.",
  objectRoles: [
    { object: "coin", role: "One half of a pair" },
    { object: "bottle cap", role: "The other half of a pair" },
  ],
  twists: [
    { title: "Shop closed", effect: "This round, you can only swap with another player." },
    { title: "Three swaps", effect: "This round, everyone swaps three times." },
    { title: "Coin rush", effect: "This round, get 1 point for each coin you have. Pairs give nothing." },
  ],
};

const PUSH_YOUR_LUCK_EXAMPLE: Game = {
  ...POINTS,
  name: "Flip or Stop",
  hook: "One more flip, or stop while you're ahead?",
  mechanic: "push_your_luck",
  setup: [
    "Put the eraser in the middle and 3 coins next to it.",
    "Asha flips the bottle cap first, then Ravi.",
  ],
  rules: [
    "On your turn, flip the bottle cap. If it lands open side up, put a coin on the eraser.",
    "Now choose: flip again, or stop.",
    "If you stop, you get 1 point for each coin on the eraser.",
    "If the cap lands open side down, your turn ends with no points.",
    "Take the coins off after each turn. The round ends when both players have had a turn.",
  ],
  whatIf: [
    "All 3 coins are on the eraser? Stop there and take 3 points.",
    "The cap falls off the table? Flip it again.",
  ],
  judgedBy: "Look at which way up the bottle cap is and count the coins on the eraser.",
  objectRoles: [
    { object: "bottle cap", role: "What you flip" },
    { object: "coin", role: "Counts the points you could win this turn" },
    { object: "eraser", role: "Where those coins wait" },
  ],
  twists: [
    { title: "Head start", effect: "This round, every turn starts with 1 coin already on the eraser." },
    { title: "Upside down", effect: "This round, open side down is good and open side up is bad." },
    { title: "Double coins", effect: "This round, each coin on the eraser is worth 2 points." },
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
