import type { Game } from "./types";

const STACK_EXAMPLE: Game = {
  name: "Wobble Bank",
  hook: "Build towers out of pocket change, and sneak the wobbly pieces onto your rivals' towers.",
  mechanic: "stack_and_balance",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. Each of you puts a coin in front of you as your tower's base.",
    "Pile the other coins, the bottle caps and the eraser in the middle.",
  ],
  rules: [
    "On your turn, place one piece from the pile on any tower.",
    "Use one hand and touch only the piece you are placing.",
    "Take turns to the left; each player gets two turns per round.",
    "A tower that falls scores nothing this round.",
    "Round end: one point per standing piece, eraser two; return pieces to the pile.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows which towers are still standing and how many pieces each one holds.",
  objectRoles: [
    { object: "coin", role: "Tower bases and steady pieces worth one point each" },
    { object: "bottle cap", role: "Slippery pieces to make a rival's tower wobble" },
    { object: "eraser", role: "Heavy piece worth two points if it stays up" },
  ],
  twists: [
    { title: "Weak hand", effect: "Place pieces with your weaker hand only." },
    { title: "Build your own", effect: "You may only place pieces on your own tower." },
    { title: "Heavy load", effect: "Each turn, place two pieces instead of one." },
  ],
};

const PUSH_YOUR_LUCK_EXAMPLE: Game = {
  name: "Flip or Fold",
  hook: "Keep flipping the bottle cap to grow the pot, but one bad landing wipes it out.",
  mechanic: "push_your_luck",
  rounds: 5,
  setup: [
    "Sit in this order going round the table: Asha, Ravi. The flipper keeps the eraser in front of them.",
    "Put the coins in a bank in the middle of the table.",
    "Put the eraser next to the bank as the pot.",
  ],
  rules: [
    "On your turn, flip the bottle cap by flicking its edge on the table.",
    "Open side up: move a coin from the bank onto the eraser.",
    "Then flip again, or stop: score a point per eraser coin, then return them.",
    "Open side down: eraser coins go back to the bank and your turn ends.",
    "The round ends after one turn each. An empty bank forces a stop.",
  ],
  winCondition: "After the last round, the player with the most points wins.",
  scoreUnit: "points",
  lowestWins: false,
  judgedBy: "Snap to settle shows whether the bottle cap landed open side up or down and how many coins sit on the eraser.",
  objectRoles: [
    { object: "bottle cap", role: "The flip: open side up grows the pot, open side down busts it" },
    { object: "coin", role: "The pot: each coin on the eraser is a point at risk" },
    { object: "eraser", role: "The pot spot where coins wait until you stop" },
  ],
  twists: [
    { title: "Double up", effect: "Open side up moves two coins onto the eraser instead of one." },
    { title: "Three and out", effect: "You must stop after your third flip." },
    { title: "Bust and steal", effect: "When you bust, the next player scores the coins on the eraser first." },
  ],
};

export const EXAMPLE_GAMES: Game[] = [STACK_EXAMPLE, PUSH_YOUR_LUCK_EXAMPLE];
