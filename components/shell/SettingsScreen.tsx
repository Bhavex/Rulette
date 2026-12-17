"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { exportAll, wipeAll } from "@/lib/client/db";
import { feel } from "@/lib/client/feedback";
import { buzz } from "@/lib/client/haptics";
import { playSound } from "@/lib/client/sound";
import { useInstalled } from "@/lib/client/install";
import { resetRecords } from "@/lib/client/records";
import { SETTINGS_KEY, resetSettings, setSetting, useSettings, type RefereeStyle, type Settings } from "@/lib/client/settings";
import { openInstall } from "@/lib/client/shell";
import { unlockAudio } from "@/lib/client/voice";
import { STYLE_LABEL } from "@/lib/referee";
import { Icon } from "../Icon";
import { RuloSays } from "../RuloSays";
import { THEME } from "./theme";

const STYLES: { value: RefereeStyle; label: string; hint: string; line: string }[] = (Object.keys(STYLE_LABEL) as RefereeStyle[]).map((value) => ({
  value,
  ...STYLE_LABEL[value],
  line:
    value === "strict"
      ? "The coin is off the spot. No points. Next player."
      : value === "dramatic"
        ? "The tower wobbles... and it HOLDS! Two points to Adya!"
        : "Close one! It's just off the spot, so no point this time.",
}));

const TOGGLES: { key: keyof Settings & ("sound" | "vibrate" | "narrate" | "offline" | "bigText" | "calm"); label: string; hint: string; group: "feel" | "app" }[] = [
  { key: "sound", label: "Sound effects", hint: "Deals, twists, points and wins", group: "feel" },
  { key: "vibrate", label: "Vibration", hint: "A buzz on taps, points and rulings", group: "feel" },
  { key: "narrate", label: "Narration", hint: "Rulo reads rounds, twists and rulings aloud", group: "feel" },
  { key: "offline", label: "Offline backup", hint: "Ready-made Table games with no internet", group: "app" },
  { key: "bigText", label: "Big text", hint: "Easier to read across the table", group: "app" },
  { key: "calm", label: "Calm motion", hint: "No idle animations, tilting or card flips", group: "app" },
];

const FAQ: { q: string; a: string }[] = [
  {
    q: "Does Rulette need the internet?",
    a: "The Table side does, because the AI reads your table and invents the game. The Deck side works with no internet, and so does the Table side with Offline backup turned on. Install the app first so it opens offline.",
  },
  {
    q: "What happens to my table photos?",
    a: "They go to OpenAI only so Rulo can spot the pieces or settle a call. Rulette doesn't keep them, and OpenAI doesn't train on them. The privacy page below has the details.",
  },
  {
    q: "How does Snap to settle work?",
    a: "When players disagree, tap Snap to settle and photograph the table. Rulo checks the photo against the game's rule for what counts, names what he sees and makes the call.",
  },
  {
    q: "How many people can play?",
    a: "The Table side takes 2 to 6 players. The Deck side goes up to 10, and only shows card games that suit your group.",
  },
  {
    q: "Can I change how Rulo sounds?",
    a: "Pick Strict, Dramatic or Chill under Referee style above. Turn Narration off if you want him to stay quiet and just show his calls.",
  },
  {
    q: "Is it free?",
    a: "Yes. Rulette is a student project with no ads, no accounts and nothing to buy.",
  },
];

function Section({ label, accent, children }: { label: string; accent: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <p className={`text-[11px] font-bold font-mono uppercase tracking-[0.06em] ${accent}`}>{label}</p>
      <div className="mt-2">{children}</div>
    </section>
  );
}

export function SettingsScreen() {
  const router = useRouter();
  const settings = useSettings();
  const installed = useInstalled();
  const [confirming, setConfirming] = useState(false);
  const theme = THEME[settings.side];
  const style = STYLES.find((item) => item.value === settings.referee) ?? STYLES[1];

  function toggle(key: (typeof TOGGLES)[number]["key"]) {
    const next = !settings[key];
    setSetting(key, next);
    if (key === "narrate" && next) unlockAudio();
    if (key === "sound" && next) playSound("coin");
    if (key !== "vibrate" || next) buzz("tap");
  }

  function list(group: "feel" | "app", extra?: ReactNode) {
    return (
      <div className={`overflow-hidden rounded-3xl ${theme.card}`}>
        {TOGGLES.filter((item) => item.group === group).map((item) => (
          <button
            key={item.key}
            type="button"
            role="switch"
            aria-checked={settings[item.key]}
            onClick={() => toggle(item.key)}
            className={`flex min-h-16 w-full items-center justify-between gap-3 border-b px-4 py-3 text-left last:border-b-0 active:bg-ink/5 ${theme.cardLine}`}
          >
            <span>
              <span className="block text-base font-bold">{item.label}</span>
              <span className={`block text-sm ${theme.cardSoft}`}>{item.hint}</span>
            </span>
            <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${settings[item.key] ? theme.switchOn : "bg-ink/20"}`}>
              <span
                className={`absolute top-1 h-5 w-5 rounded-full bg-paper shadow transition-all duration-200 ease-[cubic-bezier(0.3,1.4,0.5,1)] ${
                  settings[item.key] ? "left-6" : "left-1"
                }`}
              />
            </span>
          </button>
        ))}
        {extra}
      </div>
    );
  }

  async function download() {
    buzz("tap");
    const data = await exportAll();
    for (const key of ["rulette-game", "rulette-deck", SETTINGS_KEY]) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) data[key] = JSON.parse(raw);
      } catch {}
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "rulette-data.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function wipe() {
    if (!confirming) {
      buzz("bad");
      setConfirming(true);
      return;
    }
    try {
      Object.keys(window.localStorage)
        .filter((key) => key.startsWith("rulette"))
        .forEach((key) => window.localStorage.removeItem(key));
      window.sessionStorage.clear();
    } catch {}
    await wipeAll();
    resetRecords();
    resetSettings();
    router.replace("/");
  }

  return (
    <main
      id="main"
      className={`rise-in mx-auto min-h-dvh w-full max-w-md px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] ${theme.page}`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Back"
          onClick={() => (window.history.length > 1 ? router.back() : router.push(theme.path))}
          className={`grid h-11 w-11 place-items-center rounded-full border-2 ${theme.ring} active:bg-white/10`}
        >
          <Icon name="left" size={20} />
        </button>
        <h1 className={`text-3xl ${theme.display}`}>Settings</h1>
      </div>

      <Section label="Feel" accent={theme.accent}>
        {list("feel")}
      </Section>

      <Section label="Referee style" accent={theme.accent}>
        <div className="grid grid-cols-3 gap-2">
          {STYLES.map((item) => {
            const active = item.value === settings.referee;
            return (
              <button
                key={item.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setSetting("referee", item.value);
                  feel("ruling");
                }}
                className={`min-h-16 rounded-2xl border-2 px-2 py-2 transition ${
                  active ? `border-transparent ${theme.accentBg} tab-pop` : `${theme.ring} active:bg-white/10`
                }`}
              >
                <span className="block font-bold">{item.label}</span>
                <span className={`block text-xs ${active ? "opacity-75" : theme.soft}`}>{item.hint}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-3">
          <RuloSays text={style.line} tone={settings.side} size={72} />
        </div>
      </Section>

      <Section label="App" accent={theme.accent}>
        {list(
          "app",
          <>
            <button
              type="button"
              onClick={() => {
                buzz("tap");
                openInstall();
              }}
              className={`flex min-h-14 w-full items-center justify-between border-t px-4 text-left font-bold active:bg-ink/5 ${theme.cardLine}`}
            >
              {installed ? "Installed on this phone" : "Install Rulette on this phone"}
              <Icon name="right" size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                setSetting("tourDone", false);
                router.push(theme.path);
              }}
              className={`flex min-h-14 w-full items-center justify-between border-t px-4 text-left font-bold active:bg-ink/5 ${theme.cardLine}`}
            >
              Show the tour again
              <Icon name="right" size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                setSetting("introSeen", false);
                setSetting("tourDone", false);
                router.push(theme.path);
              }}
              className={`flex min-h-14 w-full items-center justify-between border-t px-4 text-left font-bold active:bg-ink/5 ${theme.cardLine}`}
            >
              Replay intro
              <Icon name="right" size={18} />
            </button>
          </>,
        )}
      </Section>

      <Section label="Help" accent={theme.accent}>
        <div className={`overflow-hidden rounded-2xl border-2 ${theme.ring}`}>
          {FAQ.map((item, index) => (
            <details key={item.q} className={`group ${index ? `border-t ${theme.cardLine}` : ""}`}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 font-bold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className={`px-4 pb-4 text-[15px] leading-snug ${theme.soft}`}>{item.a}</p>
            </details>
          ))}
          <Link href="/privacy" className={`flex min-h-14 w-full items-center justify-between border-t px-4 text-left font-bold active:bg-ink/5 ${theme.cardLine}`}>
            Privacy: what goes where
            <Icon name="right" size={18} />
          </Link>
        </div>
      </Section>

      <Section label="Your data" accent={theme.accent}>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={download} className={`flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 font-bold ${theme.ring}`}>
            <Icon name="download" size={18} />
            Export
          </button>
          <button
            type="button"
            onClick={wipe}
            onBlur={() => setConfirming(false)}
            className={`min-h-12 rounded-2xl border-2 font-bold transition ${confirming ? "border-ember bg-ember text-paper" : "border-ember text-ember"}`}
          >
            {confirming ? "Tap again to delete" : "Delete everything"}
          </button>
        </div>
        <p className={`mt-3 text-xs leading-relaxed ${theme.soft}`}>
          Settings, crews, history and saved games stay on this phone. Table photos are sent to the AI only to read the table.
        </p>
        <p className={`mt-2 text-xs leading-relaxed ${theme.soft}`}>
          Card, chip and jingle sounds by{" "}
          <a href="https://kenney.nl" target="_blank" rel="noreferrer" className="underline underline-offset-2">
            Kenney
          </a>
          , free to use (CC0).
        </p>
      </Section>
    </main>
  );
}
