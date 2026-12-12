import type { ReactNode } from "react";
import type { Game } from "@/lib/types";

const MECHANIC_LABEL: Record<string, string> = {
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
}: {
  game: Partial<Game>;
  writing: boolean;
  houseRules?: string[];
}) {
  const setup = (game.setup ?? []).filter(Boolean);
  const rules = (game.rules ?? []).filter(Boolean);
  const roles = (game.objectRoles ?? []).filter((role) => role?.object && role?.role);
  return (
    <article className="deal card-shadow relative overflow-hidden rounded-[28px] bg-paper p-6 text-ink">
      <div className="absolute inset-x-0 top-0 h-2 bg-gold" />
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-felt">
          {game.mechanic ? MECHANIC_LABEL[game.mechanic] ?? game.mechanic : "New game"}
        </p>
        {game.rounds ? <p className="text-xs font-bold text-ink/60">{game.rounds} rounds</p> : null}
      </div>
      {game.name ? (
        <h2 className="mt-2 font-display text-4xl font-extrabold leading-[0.95] tracking-tight">{game.name}</h2>
      ) : (
        <div className="shimmer mt-3 h-9 w-3/4 rounded-lg" />
      )}
      {game.hook ? <p className="mt-3 text-[17px] leading-snug text-ink/80">{game.hook}</p> : null}

      {setup.length ? (
        <Section title="Setup">
          <ol className="space-y-1.5">
            {setup.map((step, index) => (
              <li key={index} className="flex gap-3">
                <span className="font-display font-bold text-felt">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {rules.length ? (
        <Section title="Rules">
          <ol className="space-y-2">
            {rules.map((rule, index) => (
              <li key={index} className="flex gap-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-felt text-xs font-bold text-cream">
                  {index + 1}
                </span>
                <span className="text-[17px] leading-snug">{rule}</span>
              </li>
            ))}
          </ol>
        </Section>
      ) : null}

      {houseRules.length ? (
        <Section title="House rules">
          <ul className="space-y-1.5">
            {houseRules.map((rule, index) => (
              <li key={index} className="rounded-xl bg-gold/20 px-3 py-2 text-[15px]">
                {rule}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {game.winCondition ? (
        <div className="mt-5 rounded-2xl bg-felt px-4 py-3 text-cream">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">How to win</p>
          <p className="mt-1 text-[16px] leading-snug">{game.winCondition}</p>
        </div>
      ) : null}

      {roles.length ? (
        <Section title="Pieces">
          <ul className="grid gap-1.5">
            {roles.map((role, index) => (
              <li key={index} className="text-[15px] leading-snug">
                <span className="font-bold capitalize">{role.object}</span>
                <span className="text-ink/70"> · {role.role}</span>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {writing ? (
        <div className="mt-5 space-y-2">
          <div className="shimmer h-4 w-full rounded" />
          <div className="shimmer h-4 w-5/6 rounded" />
          <p className="pt-1 text-xs font-bold uppercase tracking-[0.2em] text-ink/50">Writing the rules…</p>
        </div>
      ) : null}
    </article>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink/50">{title}</h3>
      {children}
    </section>
  );
}
