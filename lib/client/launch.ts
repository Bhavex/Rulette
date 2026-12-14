import type { Side } from "./settings";

let pending: Side | null = null;

export function queueReplay(side: Side) {
  pending = side;
}

export function takeReplay(side: Side) {
  if (pending !== side) return false;
  pending = null;
  return true;
}
