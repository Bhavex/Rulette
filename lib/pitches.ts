import type { Pitch, ScoredPitch } from "./types";

export function pitchTotal(pitch: ScoredPitch) {
  const { fun, fairness, clarity } = pitch.scores ?? { fun: 0, fairness: 0, clarity: 0 };
  return fun + fairness + clarity;
}

export function plainObjectName(name: string) {
  return name
    .replace(/^\s*\d+\s*x\s+/i, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .trim();
}

function mainObject(pitch: Pitch) {
  return plainObjectName(pitch.objectsUsed[0] ?? "").toLowerCase();
}

export function plainPitch({ name, hook, mechanic, howItPlays, objectsUsed }: Pitch): Pitch {
  return { name, hook, mechanic, howItPlays, objectsUsed: objectsUsed.map(plainObjectName).filter(Boolean) };
}

export function bestPitches(scored: ScoredPitch[], count = 3): ScoredPitch[] {
  const ranked = scored.map((pitch, index) => ({ pitch, index })).sort((a, b) => pitchTotal(b.pitch) - pitchTotal(a.pitch) || a.index - b.index);
  const chosen: ScoredPitch[] = [];
  const passes: ((pitch: ScoredPitch) => boolean)[] = [
    (pitch) => !chosen.some((other) => other.mechanic === pitch.mechanic || mainObject(other) === mainObject(pitch)),
    (pitch) => !chosen.some((other) => other.mechanic === pitch.mechanic),
    () => true,
  ];
  for (const fits of passes) {
    for (const { pitch } of ranked) {
      if (chosen.length >= count) break;
      if (!chosen.includes(pitch) && fits(pitch)) chosen.push(pitch);
    }
  }
  return chosen.sort((a, b) => pitchTotal(b) - pitchTotal(a));
}
