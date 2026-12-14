import { createStore, useStore } from "./store";

const tabs = createStore(() => 0, 0);
const install = createStore(() => false, false);

export function holdTabs() {
  tabs.set(tabs.get() + 1);
  return () => tabs.set(Math.max(0, tabs.get() - 1));
}

export const useTabsVisible = () => useStore(tabs) > 0;
export const openInstall = () => install.set(true);
export const closeInstall = () => install.set(false);
export const useInstallOpen = () => useStore(install);
