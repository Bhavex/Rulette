"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSettings } from "@/lib/client/settings";
import { useInstallOpen, useTabsVisible } from "@/lib/client/shell";
import { InstallSheet } from "./shell/InstallSheet";
import { Splash } from "./shell/Splash";
import { TabBar } from "./shell/TabBar";
import { Tour } from "./shell/Tour";

export function AppChrome() {
  const settings = useSettings();
  const pathname = usePathname();
  const tabs = useTabsVisible();
  const install = useInstallOpen();

  useEffect(() => {
    document.documentElement.classList.toggle("big-text", settings.bigText);
  }, [settings.bigText]);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);

  const tour = !settings.tourDone && (pathname === "/" || pathname === "/deck");

  return (
    <>
      {tabs ? <TabBar /> : null}
      {tour ? <Tour /> : null}
      {install ? <InstallSheet /> : null}
      <Splash />
    </>
  );
}
