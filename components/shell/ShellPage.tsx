"use client";

import Link from "next/link";
import { useSettings } from "@/lib/client/settings";
import { Icon, type IconName } from "../Icon";
import { ShowTabs } from "./ShowTabs";
import { THEME } from "./theme";

export function ShellPage({ title, icon, heading, body }: { title: string; icon: IconName; heading: string; body: string }) {
  const settings = useSettings();
  const theme = THEME[settings.side];

  return (
    <main
      className={`mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] ${theme.page}`}
    >
      <ShowTabs />
      <div className="flex min-h-11 items-center justify-between">
        <h1 className={`text-3xl ${theme.display}`}>{title}</h1>
        <Link
          href="/settings"
          aria-label="Settings"
          className={`grid h-11 w-11 place-items-center rounded-full border-2 ${theme.ring} active:bg-white/10`}
        >
          <Icon name="gear" size={20} />
        </Link>
      </div>
      <div key={title} className="tab-in my-auto flex flex-col items-center py-10 text-center">
        <span className={`grid h-20 w-20 place-items-center rounded-full ${theme.glow} ${theme.accent}`}>
          <Icon name={icon} size={36} />
        </span>
        <span className={`mt-5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] ${theme.accentBg}`}>Coming next</span>
        <h2 className={`mt-4 text-[34px] leading-[1.02] ${theme.display}`}>{heading}</h2>
        <p className={`mt-3 max-w-[300px] text-base leading-snug ${theme.soft}`}>{body}</p>
        <Link href={theme.path} className={`mt-7 inline-flex min-h-12 items-center rounded-full border-2 px-6 font-bold ${theme.ring}`}>
          Back to play
        </Link>
      </div>
    </main>
  );
}
