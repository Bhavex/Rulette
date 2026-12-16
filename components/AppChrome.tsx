"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSettings } from "@/lib/client/settings";
import { unlockSound } from "@/lib/client/sound";
import { useInstallOpen, useTabsVisible } from "@/lib/client/shell";
import { InstallSheet } from "./shell/InstallSheet";
import { Splash } from "./shell/Splash";
import { TabBar } from "./shell/TabBar";
import { FirstRun } from "./shell/FirstRun";

export function AppChrome() {
  const settings = useSettings();
  const pathname = usePathname();
  const tabs = useTabsVisible();
  const install = useInstallOpen();

  useEffect(() => {
    document.documentElement.classList.toggle("big-text", settings.bigText);
  }, [settings.bigText]);

  useEffect(() => {
    document.documentElement.classList.toggle("calm", settings.calm);
  }, [settings.calm]);

  useEffect(() => {
    window.addEventListener("pointerdown", unlockSound, { once: true, capture: true });
    window.addEventListener("keydown", unlockSound, { once: true, capture: true });
    return () => {
      window.removeEventListener("pointerdown", unlockSound, { capture: true });
      window.removeEventListener("keydown", unlockSound, { capture: true });
    };
  }, []);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  const tour = !settings.tourDone && (pathname === "/" || pathname === "/deck");

  return (
    <>
      {tabs ? <TabBar /> : null}
      {tour ? <FirstRun /> : null}
      {install ? <InstallSheet /> : null}
      <Splash />
    </>
  );
}
