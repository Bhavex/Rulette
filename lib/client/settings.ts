import type { RefereeStyle } from "@/lib/referee";
import { setSoundOn } from "./sound";
import { createStore, useStore } from "./store";
import { setPhoneVoice, setVoiceStyle, stopSpeaking } from "./voice";

export type { RefereeStyle };

export type Side = "table" | "deck";

export type Settings = {
  sound: boolean;
  vibrate: boolean;
  narrate: boolean;
  offline: boolean;
  referee: RefereeStyle;
  bigText: boolean;
  calm: boolean;
  tourDone: boolean;
  introSeen: boolean;
  side: Side;
};

export const SETTINGS_KEY = "rulette-settings";

const DEFAULTS: Settings = {
  sound: true,
  vibrate: true,
  narrate: false,
  offline: false,
  referee: "dramatic",
  bigText: false,
  calm: false,
  tourDone: false,
  introSeen: false,
  side: "table",
};

function apply(settings: Settings) {
  setSoundOn(settings.sound);
  setPhoneVoice(settings.offline);
  setVoiceStyle(settings.referee);
}

function load(): Settings {
  let settings = DEFAULTS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (raw) settings = { ...DEFAULTS, ...(JSON.parse(raw) as Partial<Settings>) };
  } catch {}
  apply(settings);
  return settings;
}

const store = createStore<Settings>(load, { ...DEFAULTS, tourDone: true });

export function getSettings() {
  return store.get();
}

export function setSetting<K extends keyof Settings>(key: K, value: Settings[K]) {
  const current = store.get();
  if (current[key] === value) return;
  const next = { ...current, [key]: value };
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
  } catch {}
  apply(next);
  if (key === "narrate" && !value) stopSpeaking();
  store.set(next);
}

export function resetSettings() {
  store.set(DEFAULTS);
  apply(DEFAULTS);
}

export function useSettings() {
  return useStore(store);
}

export function calmMotion() {
  if (typeof window === "undefined") return false;
  if (store.get().calm) return true;
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}
