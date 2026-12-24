"use client";

import { useState, type ReactNode } from "react";
import type { Game, ObjectRole } from "@/lib/types";
import { Icon } from "./Icon";

export const MECHANIC_LABEL: Record<string, string> = {
  flick_and_aim: "Flick & aim",
  stack_and_balance: "Stack & balance",
  bluff_and_hide: "Bluff & hide",
  memory: "Memory",
  speed_and_reaction: "Speed & reaction",
  trading: "Trading",
  push_your_luck: "Push your luck",
};

export function RuleCard({
  game,
  writing,
  houseRules = [],
  compact = false,
  meta,
}: {
  game: Partial<Game>;
  writing: boolean;
  houseRules?: string[];
  compact?: boolean;
  meta?: string[];
}) {
  const setup = (game.setup ?? []).filter(Boolean);
  const rules = (game.rules ?? []).filter(Boolean);
  const whatIf = (game.whatIf ?? []).filter(Boolean);
  const roles = (game.objectRoles ?? []).filter((role) => role?.object && role?.role);
  const [showPieces, setShowPieces] = useState(false);
  return (
    <article className={`swing-in card-shadow relative overflow-hidden rounded-[28px] bg-paper text-ink ${compact ? "p-5" : "p-6"}`}>
      <div className="absolute inset-x-0 top-0 h-2 bg-sun" />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold font-mono uppercase tracking-[0.06em] text-riso">
          {game.mechanic ? MECHANIC_LABEL[game.mechanic] ?? game.mechanic : "New game"}
        </p>
        {game.rounds ? <p className="text-xs font-bold text-ink/60">{game.rounds} rounds</p> : null}
      </div>
      {game.name ? (
        <h2 className={`mt-2 font-display font-extrabold leading-[0.95] tracking-tight ${compact ? "text-3xl" : "text-4xl"}`}>
          {game.name}
        </h2>
      ) : (
        <div className="shimmer mt-3 h-9 w-3/4 rounded-lg" />
      )}
      {game.hook ? (
        <p className={`leading-snug text-ink/80 ${compact ? "mt-2 text-[15px]" : "mt-3 text-[17px]"}`}>{game.hook}</p>
      ) : null}

      {meta?.length ? (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {meta.map((item) => (
            <span key={item} className="rounded-full bg-felt/10 px-2.5 py-1 text-xs font-bold text-riso">
              {item}
            </span>
          ))}
        </div>
      ) : null}

      {setup.length ? (
        <div className={`rounded-2xl bg-sun/20 px-4 py-3 ${compact ? "mt-4" : "mt-5"}`}>
          <h3 className="mb-2 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/70">First, set up the table</h3>
          <SetupList setup={setup} />
        </div>
      ) : null}

      {rules.length ? (
        <Section title="Then play" compact={compact}>
          <ol className={compact ? "space-y-1" : "space-y-2"}>
            {rules.map((rule, index) => (
              <li key={index} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-riso text-xs font-bold text-paper">
                  {index + 1}
                </span>
                <span className={`leading-snug ${compact ? "text-[15px]" : "text-[17px]"}`}>{rule}</span>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {houseRules.length ? (
        <Section title="House rules" compact={compact}>
          <ul className="space-y-1.5">
            {houseRules.map((rule, index) => (
              <li key={index} className="rounded-xl bg-sun/20 px-3 py-2 text-[15px]">
                {rule}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {game.winCondition ? (
        <div className={`rounded-2xl border-2 border-ink bg-sun px-4 py-3 text-ink ${compact ? "mt-4" : "mt-5"}`}>
          <p className="text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-riso">How to win</p>
          <p className="mt-1 text-[16px] leading-snug">{game.winCondition}</p>
        </div>
      ) : null}

      {whatIf.length ? (
        <details className="group mt-3 rounded-2xl bg-ink/5">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between px-3 [&::-webkit-details-marker]:hidden">
            <span className="text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/60">What if…?</span>
            <span className="text-sm font-bold text-riso underline underline-offset-4 group-open:hidden">Show</span>
            <span className="hidden text-sm font-bold text-riso underline underline-offset-4 group-open:inline">Hide</span>
          </summary>
          <ul className="grid gap-1.5 px-3 pb-3">
            {whatIf.map((line, index) => (
              <li key={index} className="text-[15px] leading-snug text-ink/80">
                {line}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      {roles.length ? (
        compact ? (
          <div className="mt-3 rounded-2xl bg-ink/5">
            <button
              type="button"
              aria-expanded={showPieces}
              onClick={() => setShowPieces((value) => !value)}
              className="flex min-h-11 w-full items-center justify-between px-3 text-left"
            >
              <span className="text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/60">What each piece does</span>
              <span className="text-sm font-bold text-riso underline underline-offset-4">{showPieces ? "Hide" : "Show"}</span>
            </button>
            {showPieces ? (
              <div className="px-3 pb-3">
                <PieceList roles={roles} />
              </div>
            ) : null}
          </div>
        ) : (
          <Section title="Pieces">
            <PieceList roles={roles} />
          </Section>
        )
      ) : null}

      {!writing && game.name && rules.length ? <CopyRules game={game} setup={setup} rules={rules} houseRules={houseRules} /> : null}

      {writing ? (
        <div className="mt-5 space-y-2">
          <div className="shimmer h-4 w-full rounded" />
          <div className="shimmer h-4 w-5/6 rounded" />
          <p className="pt-1 text-xs font-bold font-mono uppercase tracking-[0.06em] text-ink/50">Writing the rules…</p>
        </div>
      ) : null}
    </article>
  );
}

function SetupList({ setup }: { setup: string[] }) {
  return (
    <ol className="space-y-1.5">
      {setup.map((step, index) => (
        <li key={index} className="flex gap-3">
          <span className="font-display font-bold text-riso">{index + 1}</span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}

function PieceList({ roles }: { roles: ObjectRole[] }) {
  return (
    <ul className="grid gap-1.5">
      {roles.map((role, index) => (
        <li key={index} className="text-[15px] leading-snug">
          <span className="font-bold capitalize">{role.object}</span>
          <span className="text-ink/70"> · {role.role}</span>
        </li>
      ))}
    </ul>
  );
}

function Section({ title, compact = false, children }: { title: string; compact?: boolean; children: ReactNode }) {
  return (
    <section className={compact ? "mt-4" : "mt-5"}>
      <h3 className="mb-2 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-ink/50">{title}</h3>
      {children}
    </section>
  );
}

export function rulesText(game: Partial<Game>, setup: string[], rules: string[], houseRules: string[]) {
  const lines = [game.name ?? "Rulette game", game.hook ?? "", "", "Set up the table:", ...setup.map((step, index) => `${index + 1}. ${step}`), "", "Then play:", ...rules.map((rule, index) => `${index + 1}. ${rule}`)];
  if (game.whatIf?.length) lines.push("", "What if...?", ...game.whatIf.map((line) => `- ${line}`));
  if (houseRules.length) lines.push("", "House rules:", ...houseRules.map((rule) => `- ${rule}`));
  if (game.winCondition) lines.push("", `How to win: ${game.winCondition}`);
  lines.push("", "Made with Rulette: https://rulette-steel.vercel.app");
  return lines.filter((line, index, all) => line || all[index - 1]).join("\n").trim();
}

function CopyRules({ game, setup, rules, houseRules }: { game: Partial<Game>; setup: string[]; rules: string[]; houseRules: string[] }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  async function copy() {
    const text = rulesText(game, setup, rules, houseRules);
    try {
      await navigator.clipboard.writeText(text);
      setState("copied");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2200);
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-ink px-4 text-sm font-bold active:bg-ink/5"
    >
      <Icon name={state === "copied" ? "check" : "copy"} size={16} />
      {state === "copied" ? "Copied. Paste it in your group chat" : state === "failed" ? "Couldn't copy on this browser" : "Copy rules"}
    </button>
  );
}
