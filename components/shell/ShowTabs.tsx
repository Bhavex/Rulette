"use client";

import { useEffect } from "react";
import { setSetting, type Side } from "@/lib/client/settings";
import { holdTabs } from "@/lib/client/shell";

export function ShowTabs({ side }: { side?: Side }) {
  useEffect(() => holdTabs(), []);
  useEffect(() => {
    if (side) setSetting("side", side);
  }, [side]);
  return null;
}
