import type { Metadata } from "next";
import { ShellPage } from "@/components/shell/ShellPage";

export const metadata: Metadata = { title: "Crew · Rulette" };

export default function CrewPage() {
  return (
    <ShellPage
      title="Crew"
      icon="users"
      heading="Your regulars, saved."
      body="Save the names you always play with, then pick tonight's crew in one tap. Wins follow each player across games."
    />
  );
}
