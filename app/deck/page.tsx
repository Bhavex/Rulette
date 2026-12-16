import type { Metadata, Viewport } from "next";
import DeckApp from "@/components/deck/DeckApp";

export const metadata: Metadata = {
  title: "Rulette · Deck",
  description: "Got a deck of cards? Rulette deals you the right card game for your table, with every rule.",
};

export const viewport: Viewport = {
  themeColor: "#e7e3db",
};

export default function DeckPage() {
  return <DeckApp />;
}
