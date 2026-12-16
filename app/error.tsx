"use client";

import { useEffect } from "react";
import { Oops } from "@/components/shell/Oops";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error("[rulette]", error);
  }, [error]);
  return (
    <Oops
      code="Something broke"
      heading="Rulo dropped his whistle."
      body="Something went wrong on this screen. Your crew and history are safe on this phone."
      mood="thinking"
      bubble="Hmm..."
    >
      <button
        type="button"
        onClick={() => retry()}
        className="print-button inline-flex min-h-14 items-center justify-center rounded-2xl bg-paper px-6 font-display text-lg font-extrabold text-ink"
      >
        Try again
      </button>
    </Oops>
  );
}
