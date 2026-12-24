import { MECHANICS, TRAITS } from "./types";

const str = { type: "string" } as const;
const strList = { type: "array", items: str } as const;

export const scanSchema = {
  type: "object",
  additionalProperties: false,
  required: ["objects"],
  properties: {
    objects: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "count", "traits", "safe"],
        properties: {
          name: str,
          count: { type: "integer" },
          traits: { type: "array", items: { type: "string", enum: [...TRAITS] } },
          safe: { type: "boolean" },
        },
      },
    },
  },
};

export const gameSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "name",
    "hook",
    "mechanic",
    "rounds",
    "setup",
    "rules",
    "whatIf",
    "winCondition",
    "scoreUnit",
    "lowestWins",
    "judgedBy",
    "objectRoles",
    "twists",
  ],
  properties: {
    name: str,
    hook: str,
    mechanic: { type: "string", enum: [...MECHANICS] },
    rounds: { type: "integer" },
    setup: strList,
    rules: strList,
    whatIf: strList,
    winCondition: str,
    scoreUnit: str,
    lowestWins: { type: "boolean" },
    judgedBy: str,
    objectRoles: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["object", "role"],
        properties: { object: str, role: str },
      },
    },
    twists: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "effect"],
        properties: { title: str, effect: str },
      },
    },
  },
};

export const rulingSchema = {
  type: "object",
  additionalProperties: false,
  required: ["ruling", "confident", "houseRule"],
  properties: {
    ruling: str,
    confident: { type: "boolean" },
    houseRule: str,
  },
};

export const pitchSchema = {
  type: "object",
  additionalProperties: false,
  required: ["pitches"],
  properties: {
    pitches: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "hook", "mechanic", "howItPlays", "objectsUsed", "scores", "reason"],
        properties: {
          name: str,
          hook: str,
          mechanic: { type: "string", enum: [...MECHANICS] },
          howItPlays: str,
          objectsUsed: strList,
          scores: {
            type: "object",
            additionalProperties: false,
            required: ["fun", "fairness", "clarity"],
            properties: { fun: { type: "integer" }, fairness: { type: "integer" }, clarity: { type: "integer" } },
          },
          reason: str,
        },
      },
    },
  },
};
