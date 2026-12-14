import type { Metadata } from "next";
import { ShellPage } from "@/components/shell/ShellPage";

export const metadata: Metadata = { title: "History · Rulette" };

export default function HistoryPage() {
  return (
    <ShellPage
      title="History"
      icon="clock"
      heading="Every game, remembered."
      body="Finished games land here with the winner, the final scores and the table photo, so you can replay a favourite."
    />
  );
}
