import { createStore, useStore } from "./store";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const prompt = createStore<PromptEvent | null>(() => null, null);
const installed = createStore(() => isStandalone(), false);

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    prompt.set(event as PromptEvent);
  });
  window.addEventListener("appinstalled", () => {
    prompt.set(null);
    installed.set(true);
  });
}

export function isStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function isIOS() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export const useInstallPrompt = () => useStore(prompt);
export const useInstalled = () => useStore(installed);

export async function promptInstall() {
  const event = prompt.get();
  if (!event) return false;
  await event.prompt();
  const choice = await event.userChoice;
  prompt.set(null);
  if (choice.outcome === "accepted") installed.set(true);
  return choice.outcome === "accepted";
}
