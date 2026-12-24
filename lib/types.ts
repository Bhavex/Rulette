import type { RefereeStyle } from "./referee";

export const TRAITS = [
  "roll",
  "flip",
  "stack",
  "slide",
  "flick",
  "spin",
  "balance",
  "hide",
  "contain",
] as const;

export const MECHANICS = [
  "flick_and_aim",
  "stack_and_balance",
  "bluff_and_hide",
  "memory",
  "speed_and_reaction",
  "trading",
  "push_your_luck",
] as const;

export type Trait = (typeof TRAITS)[number];
export type Mechanic = (typeof MECHANICS)[number];
export type Mood = "competitive" | "chaotic";
export type Minutes = 5 | 10 | 15;

export type TableObject = {
  name: string;
  count: number;
  traits: Trait[];
  safe: boolean;
};

export type ObjectRole = { object: string; role: string };
export type Twist = { title: string; effect: string };

export type Game = {
  name: string;
  hook: string;
  mechanic: Mechanic;
  rounds: number;
  setup: string[];
  rules: string[];
  whatIf?: string[];
  winCondition: string;
  scoreUnit: string;
  lowestWins: boolean;
  judgedBy: string;
  objectRoles: ObjectRole[];
  twists: Twist[];
};

export type Ruling = {
  ruling: string;
  confident: boolean;
  houseRule: string;
};

export type Exchange = { q: string; a: string };

export type Pitch = {
  name: string;
  hook: string;
  mechanic: Mechanic;
  howItPlays: string;
  objectsUsed: string[];
};

export type PitchScores = { fun: number; fairness: number; clarity: number };

export type ScoredPitch = Pitch & { scores: PitchScores; reason: string };

export type PitchRequest = {
  objects: TableObject[];
  players: string[];
  minutes: Minutes;
  mood: Mood;
  avoid: string[];
};

export type GameRequest = {
  objects: TableObject[];
  players: string[];
  minutes: Minutes;
  mood: Mood;
  avoid: string[];
  pitch?: Pitch | null;
};

export type RefereeRequest = {
  style?: RefereeStyle;
  game: Game;
  players: string[];
  scores: number[];
  round: number;
  activeTwist: Twist | null;
  houseRules: string[];
  history: Exchange[];
  question: string;
  photo: string | null;
};

export type Mode = "live" | "demo";
