"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSettings } from "@/lib/client/settings";
import { Icon } from "../Icon";
import { ShowTabs } from "./ShowTabs";
import { THEME } from "./theme";

export function TabPage({ title, children }: { title: string; children: ReactNode }) {
  const theme = THEME[useSettings().side];
  return (
    <main
      id="main"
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
      <div key={title} className="tab-in flex flex-1 flex-col">
        {children}
      </div>
    </main>
  );
}

export function EmptyState({
  icon,
  heading,
  body,
  children,
}: {
  icon: ReactNode;
  heading: string;
  body: string;
  children?: ReactNode;
}) {
  const theme = THEME[useSettings().side];
  return (
    <div className="my-auto flex flex-col items-center py-10 text-center">
      <span className={`grid h-20 w-20 place-items-center rounded-full ${theme.glow} ${theme.accent}`}>{icon}</span>
      <h2 className={`mt-5 text-[32px] leading-[1.02] ${theme.display}`}>{heading}</h2>
      <p className={`mt-3 max-w-[300px] text-base leading-snug ${theme.soft}`}>{body}</p>
      {children ? <div className="mt-7 flex flex-col items-center gap-3">{children}</div> : null}
    </div>
  );
}
