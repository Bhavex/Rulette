type Sound = "up" | "down" | "deal" | "twist" | "win";

let context: AudioContext | null = null;
let enabled = true;

export function setSoundOn(value: boolean) {
  enabled = value;
}

function audio() {
  if (typeof window === "undefined") return null;
  if (!context) {
    const Context =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Context) return null;
    context = new Context();
  }
  if (context.state === "suspended") void context.resume();
  return context;
}

function tone(ctx: AudioContext, frequency: number, start: number, length: number, type: OscillatorType, volume: number) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.05);
}

export function playSound(sound: Sound) {
  if (!enabled) return;
  try {
    const ctx = audio();
    if (!ctx) return;
    const now = ctx.currentTime + 0.01;
    if (sound === "up") {
      tone(ctx, 660, now, 0.12, "triangle", 0.2);
      tone(ctx, 990, now + 0.07, 0.16, "triangle", 0.18);
    } else if (sound === "down") {
      tone(ctx, 440, now, 0.14, "triangle", 0.16);
      tone(ctx, 330, now + 0.08, 0.18, "triangle", 0.14);
    } else if (sound === "deal") {
      [0, 0.09, 0.18].forEach((offset, index) => tone(ctx, 520 + index * 90, now + offset, 0.08, "square", 0.05));
    } else if (sound === "twist") {
      [784, 988, 1175, 1568].forEach((frequency, index) => tone(ctx, frequency, now + index * 0.07, 0.35, "sine", 0.16));
    } else {
      [523, 659, 784, 1047].forEach((frequency, index) => tone(ctx, frequency, now + index * 0.13, 0.4, "triangle", 0.2));
      tone(ctx, 1319, now + 0.55, 0.7, "triangle", 0.2);
    }
  } catch {}
}
