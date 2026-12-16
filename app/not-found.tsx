import type { Metadata } from "next";
import { Oops } from "@/components/shell/Oops";

export const metadata: Metadata = { title: "Wrong table · Rulette" };

export default function NotFound() {
  return (
    <Oops
      code="Error 404"
      heading="Wrong table."
      body="This page isn't part of the game. It may have moved, or the link has a typo."
      mood="ruling"
      bubble="Foul!"
    />
  );
}
