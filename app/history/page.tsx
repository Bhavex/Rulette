import type { Metadata } from "next";
import { HistoryScreen } from "@/components/crew/HistoryScreen";

export const metadata: Metadata = { title: "History · Rulette" };

export default function HistoryPage() {
  return <HistoryScreen />;
}
