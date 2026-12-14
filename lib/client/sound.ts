export type Sound =
  | "up"
  | "down"
  | "deal"
  | "twist"
  | "win"
  | "knock"
  | "coin"
  | "spin"
  | "place"
  | "shutter"
  | "whistle"
  | "drumroll"
  | "pop";

const FILES = ["shuffle", "flick1", "flick2", "flick3", "place", "fan", "chip-up", "chip-down", "coin", "knock", "pop", "hit", "sting", "fanfare"] as const;
type File = (typeof FILES)[number];

let context: AudioContext | null = null;
let enabled = true;
let loading: Promise<void> | null = null;
const buffers = new Map<File, AudioBuffer>();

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

function load(ctx: AudioContext) {
  if (!loading) {
    loading = Promise.all(
      FILES.map(async (name) => {
        try {
          const response = await fetch(`/sounds/${name}.mp3`);
          if (!response.ok) return;
          buffers.set(name, await ctx.decodeAudioData(await response.arrayBuffer()));
        } catch {}
      }),
    ).then(() => undefined);
  }
  return loading;
}

export function unlockSound() {
  try {
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session && session.type !== "ambient") session.type = "ambient";
  } catch {}
  const ctx = audio();
  if (ctx) void load(ctx);
}

function sample(ctx: AudioContext, name: File, at: number, volume = 1, rate = 1) {
  const buffer = buffers.get(name);
  if (!buffer) return false;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  gain.gain.value = volume;
  source.connect(gain).connect(ctx.destination);
  source.start(at);
  return true;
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

function noise(ctx: AudioContext, start: number, length: number, volume: number, filter: BiquadFilterType, frequency: number) {
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let index = 0; index < data.length; index += 1) data[index] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  const shape = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = buffer;
  shape.type = filter;
  shape.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  source.connect(shape).connect(gain).connect(ctx.destination);
  source.start(start);
}

function whistle(ctx: AudioContext, start: number, length: number) {
  const oscillator = ctx.createOscillator();
  const wobble = ctx.createOscillator();
  const depth = ctx.createGain();
  const gain = ctx.createGain();
  oscillator.type = "sine";
  oscillator.frequency.value = 2600;
  wobble.frequency.value = 38;
  depth.gain.value = 160;
  wobble.connect(depth).connect(oscillator.frequency);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.16, start + 0.02);
  gain.gain.setValueAtTime(0.16, start + length - 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  wobble.start(start);
  oscillator.stop(start + length + 0.05);
  wobble.stop(start + length + 0.05);
  noise(ctx, start, length, 0.05, "bandpass", 2600);
}

function fallback(ctx: AudioContext, sound: Sound, now: number) {
  if (sound === "up") {
    tone(ctx, 660, now, 0.12, "triangle", 0.2);
    tone(ctx, 990, now + 0.07, 0.16, "triangle", 0.18);
  } else if (sound === "down") {
    tone(ctx, 440, now, 0.14, "triangle", 0.16);
    tone(ctx, 330, now + 0.08, 0.18, "triangle", 0.14);
  } else if (sound === "deal" || sound === "place") {
    [0, 0.09, 0.18].forEach((offset, index) => tone(ctx, 520 + index * 90, now + offset, 0.08, "square", 0.05));
  } else if (sound === "twist") {
    [784, 988, 1175, 1568].forEach((frequency, index) => tone(ctx, frequency, now + index * 0.07, 0.35, "sine", 0.16));
  } else if (sound === "win") {
    [523, 659, 784, 1047].forEach((frequency, index) => tone(ctx, frequency, now + index * 0.13, 0.4, "triangle", 0.2));
    tone(ctx, 1319, now + 0.55, 0.7, "triangle", 0.2);
  } else if (sound === "coin") {
    tone(ctx, 2093, now, 0.25, "sine", 0.12);
    tone(ctx, 2637, now + 0.05, 0.3, "sine", 0.1);
  } else if (sound === "knock") {
    noise(ctx, now, 0.08, 0.3, "lowpass", 400);
  } else if (sound === "pop") {
    tone(ctx, 880, now, 0.08, "sine", 0.2);
  } else if (sound === "drumroll") {
    for (let index = 0; index < 14; index += 1) noise(ctx, now + index * 0.045, 0.05, 0.12 + index * 0.012, "lowpass", 900);
    noise(ctx, now + 0.66, 0.25, 0.4, "lowpass", 600);
  }
}

export function playSound(sound: Sound) {
  if (!enabled) return;
  try {
    const ctx = audio();
    if (!ctx) return;
    void load(ctx);
    const now = ctx.currentTime + 0.01;
    if (sound === "whistle") {
      whistle(ctx, now, 0.14);
      whistle(ctx, now + 0.2, 0.32);
      return;
    }
    if (sound === "shutter") {
      noise(ctx, now, 0.05, 0.35, "highpass", 2500);
      noise(ctx, now + 0.07, 0.06, 0.25, "bandpass", 1800);
      return;
    }
    if (sound === "spin") {
      for (let index = 0; index < 6; index += 1) tone(ctx, 1500 + index * 180, now + index * 0.09, 0.05, "sine", 0.05);
      return;
    }
    let played = false;
    if (sound === "up") played = sample(ctx, "chip-up", now, 0.9);
    else if (sound === "down") played = sample(ctx, "chip-down", now, 0.8);
    else if (sound === "deal") {
      played = sample(ctx, "shuffle", now, 0.8);
      if (played) (["flick1", "flick2", "flick3"] as File[]).forEach((name, index) => sample(ctx, name, now + 1.05 + index * 0.16, 0.9));
    } else if (sound === "place") played = sample(ctx, "place", now, 0.9);
    else if (sound === "twist") {
      played = sample(ctx, "fan", now, 0.8);
      if (played) sample(ctx, "sting", now + 0.18, 0.55);
    } else if (sound === "win") played = sample(ctx, "fanfare", now, 0.7);
    else if (sound === "coin") played = sample(ctx, "coin", now, 0.9);
    else if (sound === "knock") played = sample(ctx, "knock", now, 0.9);
    else if (sound === "pop") played = sample(ctx, "pop", now, 0.9);
    else if (sound === "drumroll") played = sample(ctx, "hit", now, 0.6);
    if (!played) fallback(ctx, sound, now);
  } catch {}
}
