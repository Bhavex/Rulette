import type { Metadata } from "next";
import { CrewScreen } from "@/components/crew/CrewScreen";

export const metadata: Metadata = { title: "Crew · Rulette" };

export default function CrewPage() {
  return <CrewScreen />;
}
