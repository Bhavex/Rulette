import type { TableObject, Trait } from "./types";

const COUNT_PATTERNS = [
  /^(\d+)\s*[x×]?\s+(.+)$/i,
  /^(.+?)\s*[([]\s*[x×]?\s*(\d+)\s*[)\]]$/i,
  /^(.+?)\s+[x×]\s*(\d+)$/i,
];

export const TOO_FEW_OBJECTS = "I need at least two safe objects to invent a real game. Add something from your pockets.";

export const FEW_OBJECTS_TIP = "Games get better with more pieces. Add 2 or 3 small things if you can, like coins or bottle caps.";

const DANGEROUS =
  /\b(knife|knives|blades?|razors?|scissors?|cutters?|needles?|thumbtacks?|syringes?|lighters?|matches|matchsticks?|candles?|guns?|chaku|chaaku|kainchi)\b/i;

export function soundsDangerous(name: string) {
  return DANGEROUS.test(name);
}

function safeCount(objects: TableObject[]) {
  return cleanObjects(objects).reduce((total, object) => total + (object.safe ? object.count : 0), 0);
}

export function enoughObjects(objects: TableObject[]) {
  return safeCount(objects) >= 2;
}

export function fewObjects(objects: TableObject[]) {
  return safeCount(objects) < 5;
}

export function splitCount(raw: string): { name: string; count: number | null } {
  const text = raw.trim().replace(/\s+/g, " ");
  for (const [index, pattern] of COUNT_PATTERNS.entries()) {
    const match = text.match(pattern);
    if (!match) continue;
    const [number, name] = index === 0 ? [match[1], match[2]] : [match[2], match[1]];
    return { name: name.trim(), count: Number(number) };
  }
  return { name: text, count: null };
}

export function cleanObjects(objects: TableObject[]): TableObject[] {
  const merged = new Map<string, TableObject>();
  for (const object of objects) {
    const { name, count } = splitCount(object.name);
    if (!name) continue;
    const total = Math.min(Math.max(object.count > 1 ? object.count : (count ?? object.count), 1), 20);
    const key = name.toLowerCase();
    const existing = merged.get(key);
    if (!existing) {
      merged.set(key, { ...object, name, count: total });
      continue;
    }
    merged.set(key, {
      ...existing,
      count: Math.max(existing.count, total),
      traits: [...new Set<Trait>([...existing.traits, ...object.traits])],
      safe: existing.safe && object.safe,
    });
  }
  return [...merged.values()];
}
