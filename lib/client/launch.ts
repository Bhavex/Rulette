import type { Minutes, TableObject } from "@/lib/types";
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

export type PartyStart = { side: Side; players: string[]; minutes?: Minutes; objects?: TableObject[]; auto?: boolean };

let partyStart: PartyStart | null = null;

export function queuePartyStart(start: PartyStart) {
  partyStart = start;
}

export function peekPartyStart(side: Side) {
  return partyStart && partyStart.side === side ? partyStart : null;
}

export function clearPartyStart() {
  partyStart = null;
}
