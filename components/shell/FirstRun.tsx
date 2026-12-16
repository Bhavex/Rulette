"use client";

import { useState } from "react";
import { getSettings, setSetting } from "@/lib/client/settings";
import { Intro } from "./Intro";
import { Tour } from "./Tour";
import { Welcome } from "./Welcome";

type Stage = "intro" | "welcome" | "tour";

function firstStage(): Stage {
  if (getSettings().introSeen) return "tour";
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "welcome";
  } catch {}
  return "intro";
}

export function FirstRun() {
  const [stage, setStage] = useState<Stage>(firstStage);

  if (stage === "tour") return <Tour />;
  return (
    <>
      <Welcome
        onPlay={() => {
          setSetting("introSeen", true);
          setStage("tour");
        }}
        onSkip={() => {
          setSetting("introSeen", true);
          setSetting("tourDone", true);
        }}
      />
      {stage === "intro" ? <Intro onDone={() => setStage("welcome")} /> : null}
    </>
  );
}
