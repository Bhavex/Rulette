import type { Metadata } from "next";
import { PartyScreen } from "@/components/party/PartyScreen";

export const metadata: Metadata = { title: "Party · Rulette" };

export default function PartyPage() {
  return <PartyScreen />;
}
