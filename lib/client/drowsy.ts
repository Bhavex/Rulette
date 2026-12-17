import { useSyncExternalStore } from "react";

export type Drowsy = { asleep: boolean; woke: number };

const SLEEP_AFTER = 20000;
const SERVER: Drowsy = { asleep: false, woke: 0 };
const listeners = new Set<() => void>();
let state: Drowsy = SERVER;
let timer = 0;
let attached = false;

function emit(next: Drowsy) {
  state = next;
  listeners.forEach((listener) => listener());
}

function schedule() {
  window.clearTimeout(timer);
  timer = window.setTimeout(() => emit({ ...state, asleep: true }), SLEEP_AFTER);
}

function activity() {
  if (state.asleep) emit({ asleep: false, woke: Date.now() });
  schedule();
}

function attach() {
  if (attached) return;
  attached = true;
  for (const name of ["pointerdown", "keydown", "wheel", "touchstart"] as const) window.addEventListener(name, activity, { passive: true });
  schedule();
}

function detach() {
  if (!attached) return;
  attached = false;
  for (const name of ["pointerdown", "keydown", "wheel", "touchstart"] as const) window.removeEventListener(name, activity);
  window.clearTimeout(timer);
  if (state.asleep) state = { asleep: false, woke: 0 };
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  attach();
  return () => {
    listeners.delete(listener);
    if (!listeners.size) detach();
  };
}

export function useDrowsy(enabled: boolean) {
  const value = useSyncExternalStore(enabled ? subscribe : noop, () => (enabled ? state : SERVER), () => SERVER);
  return value;
}

function noop() {
  return () => {};
}
