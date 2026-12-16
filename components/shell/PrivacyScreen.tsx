"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useSettings } from "@/lib/client/settings";
import { TabPage } from "./TabPage";
import { THEME } from "./theme";

const UPDATED = "16 December 2026";

const SECTIONS: { heading: string; body: ReactNode }[] = [
  {
    heading: "The short version",
    body: "Rulette has no accounts and no database of its own. Your crew, game history and settings stay on this phone. Photos and voice questions go to OpenAI only so Rulo can see the table and hear you, and Rulette never keeps them.",
  },
  {
    heading: "What stays on your phone",
    body: "Player names, avatars, stats, finished games and your settings are saved in this browser's own storage. They never leave the phone unless you export them yourself.",
  },
  {
    heading: "What goes to OpenAI",
    body: "On the Table side, Rulette sends OpenAI the photo of your table, the player names you typed, the rule card, and any question you ask or photo you take with Snap to settle. Rulo's spoken answers are made by OpenAI too. The Deck side and Offline backup send nothing at all.",
  },
  {
    heading: "What OpenAI does with it",
    body: (
      <>
        Rulette asks OpenAI not to store its responses. Under OpenAI&apos;s API policy, data sent through the API is not used to train its models, and it may be kept for up to 30 days to check for abuse before it is deleted.{" "}
        <a href="https://developers.openai.com/api/docs/guides/your-data" target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">
          Read OpenAI&apos;s data policy
        </a>
        .
      </>
    ),
  },
  {
    heading: "Visit counts",
    body: "Rulette uses Vercel Web Analytics to count page visits and check how fast screens load. It sets no cookies, doesn't follow you to other sites, and doesn't know who you are, so there is no cookie banner.",
  },
  {
    heading: "Deleting your data",
    body: (
      <>
        Open{" "}
        <Link href="/settings" className="font-bold underline underline-offset-4">
          Settings
        </Link>
         and go to Your data. Export downloads a copy, and Delete everything erases all that Rulette saved on this phone. Clearing this site&apos;s data in your browser does the same.
      </>
    ),
  },
  {
    heading: "Who made this",
    body: (
      <>
        Rulette is a student project by Bhavishya Puri and Adya Mohanka at VIT Vellore. Questions or problems: open an issue on{" "}
        <a href="https://github.com/Bhavex/Rulette" target="_blank" rel="noreferrer" className="font-bold underline underline-offset-4">
          GitHub
        </a>
        .
      </>
    ),
  },
];

export function PrivacyScreen() {
  const theme = THEME[useSettings().side];
  return (
    <TabPage title="Privacy">
      <p className={`mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.06em] ${theme.accent}`}>Last updated {UPDATED}</p>
      <div className="mt-4 space-y-3">
        {SECTIONS.map((section) => (
          <section key={section.heading} className="print-box rounded-2xl bg-paper p-4 text-ink">
            <h2 className="font-display text-xl font-black leading-tight">{section.heading}</h2>
            <p className="mt-1.5 text-[15px] leading-snug text-ink/80">{section.body}</p>
          </section>
        ))}
      </div>
    </TabPage>
  );
}
