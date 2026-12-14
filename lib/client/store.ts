import { useSyncExternalStore } from "react";

export type Store<T> = {
  get: () => T;
  set: (next: T) => void;
  subscribe: (listener: () => void) => () => void;
  server: () => T;
};

export function createStore<T>(init: () => T, server: T): Store<T> {
  let value: { current: T } | null = null;
  const listeners = new Set<() => void>();
  return {
    get: () => {
      if (!value) value = { current: init() };
      return value.current;
    },
    set: (next) => {
      value = { current: next };
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    server: () => server,
  };
}

export function useStore<T>(store: Store<T>) {
  return useSyncExternalStore(store.subscribe, store.get, store.server);
}
