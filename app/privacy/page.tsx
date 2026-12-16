import type { Metadata } from "next";
import { PrivacyScreen } from "@/components/shell/PrivacyScreen";

export const metadata: Metadata = {
  title: "Privacy · Rulette",
  description: "What Rulette keeps on your phone, what it sends to OpenAI, and how to delete it.",
};

export default function PrivacyPage() {
  return <PrivacyScreen />;
}
