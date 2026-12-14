import type { Metadata } from "next";
import { SettingsScreen } from "@/components/shell/SettingsScreen";

export const metadata: Metadata = { title: "Settings · Rulette" };

export default function SettingsPage() {
  return <SettingsScreen />;
}
