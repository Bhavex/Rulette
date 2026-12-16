"use client";

import Link from "next/link";
import { useSettings } from "@/lib/client/settings";
import { Icon, type IconName } from "../Icon";
import { EmptyState, TabPage } from "./TabPage";
import { THEME } from "./theme";

export function ShellPage({ title, icon, heading, body }: { title: string; icon: IconName; heading: string; body: string }) {
  const theme = THEME[useSettings().side];
  return (
    <TabPage title={title}>
      <EmptyState icon={<Icon name={icon} size={36} />} heading={heading} body={body}>
        <span className={`rounded-full px-3 py-1 text-[11px] font-bold font-mono uppercase tracking-[0.06em] ${theme.accentBg}`}>Coming next</span>
        <Link href={theme.path} className={`inline-flex min-h-12 items-center rounded-full border-2 px-6 font-bold ${theme.ring}`}>
          Back to play
        </Link>
      </EmptyState>
    </TabPage>
  );
}
