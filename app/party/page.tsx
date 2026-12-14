import type { Metadata } from "next";
import { ShellPage } from "@/components/shell/ShellPage";

export const metadata: Metadata = { title: "Party · Rulette" };

export default function PartyPage() {
  return (
    <ShellPage
      title="Party"
      icon="trophy"
      heading="Party modes."
      body="Tournament nights, team battles and quick-fire rounds for big groups, with a running leaderboard."
    />
  );
}
