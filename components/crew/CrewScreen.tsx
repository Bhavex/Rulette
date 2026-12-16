"use client";

import { useState } from "react";
import { buzz } from "@/lib/client/haptics";
import {
  AVATAR_COLORS,
  addCrew,
  removeCrew,
  sameName,
  statsFor,
  unsavedNames,
  updateCrew,
  useRecords,
  whenText,
  type CrewMember,
} from "@/lib/client/records";
import { useSettings } from "@/lib/client/settings";
import { Icon } from "../Icon";
import { Sheet } from "../shell/Sheet";
import { EmptyState, TabPage } from "../shell/TabPage";
import { THEME } from "../shell/theme";
import { Avatar } from "./Avatar";

function Swatches({ value, onChange }: { value: number; onChange: (color: number) => void }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Colour">
      {AVATAR_COLORS.map((tone, index) => (
        <button
          key={tone}
          type="button"
          role="radio"
          aria-checked={value === index}
          aria-label={`Colour ${index + 1}`}
          onClick={() => {
            buzz("tap");
            onChange(index);
          }}
          className={`h-11 w-11 rounded-full transition ${value === index ? "scale-110 ring-[3px] ring-ink ring-offset-2 ring-offset-paper" : ""}`}
          style={{ background: tone }}
        />
      ))}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-ink/5 px-3 py-2.5">
      <p className="truncate font-display text-xl font-extrabold leading-tight">{value}</p>
      <p className="text-xs font-bold font-mono uppercase tracking-[0.06em] text-ink/55">{label}</p>
    </div>
  );
}

export function CrewScreen() {
  const theme = THEME[useSettings().side];
  const { ready, crew, history } = useRecords();
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState("");
  const [color, setColor] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);
  const [rename, setRename] = useState("");
  const [confirm, setConfirm] = useState(false);
  const open = crew.find((member) => member.id === openId) ?? null;
  const suggestions = unsavedNames(history.flatMap((entry) => entry.players), crew).slice(0, 8);
  const duplicate = !!draft.trim() && crew.some((member) => sameName(member.name, draft));

  function startAdding() {
    buzz("tap");
    setDraft("");
    setColor(crew.length % AVATAR_COLORS.length);
    setAdding(true);
  }

  async function save() {
    if (!draft.trim() || duplicate) return;
    buzz("good");
    await addCrew(draft, color);
    setAdding(false);
  }

  function openMember(member: CrewMember) {
    buzz("tap");
    setRename(member.name);
    setConfirm(false);
    setOpenId(member.id);
  }

  function commitRename(member: CrewMember) {
    const clean = rename.trim().slice(0, 16);
    if (!clean || clean === member.name || crew.some((item) => item.id !== member.id && sameName(item.name, clean))) {
      setRename(member.name);
      return;
    }
    void updateCrew({ ...member, name: clean });
  }

  const ranked = crew
    .map((member) => ({ member, stats: statsFor(member.name, history) }))
    .sort((a, b) => b.stats.wins - a.stats.wins || b.stats.played - a.stats.played || a.member.createdAt - b.member.createdAt);

  return (
    <TabPage title="Crew">
      {!ready ? (
        <div className="mt-6 grid gap-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="shimmer h-[76px] rounded-3xl opacity-40" />
          ))}
        </div>
      ) : crew.length ? (
        <div className="mt-5 grid gap-2">
          {ranked.map(({ member, stats }, index) => (
            <button
              key={member.id}
              type="button"
              onClick={() => openMember(member)}
              style={{ animationDelay: `${index * 50}ms` }}
              className={`fade-up flex min-h-[76px] items-center gap-3 rounded-3xl px-3 py-3 text-left active:scale-[0.99] ${theme.card}`}
            >
              <Avatar name={member.name} color={member.color} size={50} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-display text-lg font-extrabold leading-tight">{member.name}</span>
                <span className="block text-sm text-ink/60">
                  {stats.played ? `${stats.played} ${stats.played === 1 ? "game" : "games"} · ${stats.wins} ${stats.wins === 1 ? "win" : "wins"}` : "No games yet"}
                </span>
              </span>
              {stats.streak >= 2 ? (
                <span className="shrink-0 rounded-full bg-ember px-2.5 py-1 text-xs font-bold text-paper">{stats.streak} in a row</span>
              ) : stats.played ? (
                <span className="shrink-0 font-display text-lg font-extrabold text-ink/70">{stats.rate}%</span>
              ) : null}
            </button>
          ))}
          <button
            type="button"
            onClick={startAdding}
            className={`mt-1 flex min-h-14 items-center justify-center gap-2 rounded-3xl border-2 border-dashed font-bold ${theme.ring}`}
          >
            <Icon name="plus" size={20} />
            Add a player
          </button>
        </div>
      ) : (
        <EmptyState
          icon={<Icon name="users" size={36} />}
          heading="Your regulars, saved."
          body="Save the people you always play with. Pick them in one tap on either side, and their wins and streaks follow them."
        >
          <button type="button" onClick={startAdding} className={`inline-flex min-h-14 items-center gap-2 rounded-full px-7 font-display text-lg font-bold ${theme.accentBg}`}>
            <Icon name="plus" size={20} />
            Add a player
          </button>
        </EmptyState>
      )}

      {ready && suggestions.length ? (
        <section className="mt-6">
          <p className={`text-[11px] font-bold font-mono uppercase tracking-[0.06em] ${theme.accent}`}>From recent games</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {suggestions.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  buzz("good");
                  void addCrew(name);
                }}
                className="flex min-h-11 items-center gap-2 rounded-full bg-white/10 py-1 pl-1 pr-3.5 text-sm font-bold ring-1 ring-white/15 active:bg-white/20"
              >
                <Avatar name={name} size={34} />
                {name}
                <span aria-hidden className="text-lg leading-none opacity-70">
                  +
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {adding ? (
        <Sheet label="Add a player" onClose={() => setAdding(false)}>
          <div className="flex items-center gap-4">
            <span key={`${draft.trim().slice(0, 2)}-${color}`} className="tab-pop">
              <Avatar name={draft.trim() || "?"} color={color} size={64} />
            </span>
            <p className="font-display text-2xl font-extrabold tracking-tight">Add a player</p>
          </div>
          <label className="mt-5 block text-sm font-bold" htmlFor="crew-name">
            Name
          </label>
          <input
            id="crew-name"
            autoFocus
            value={draft}
            maxLength={16}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") void save();
            }}
            placeholder="Aman"
            className="mt-1 min-h-13 w-full rounded-2xl bg-ink/5 px-4 font-display text-lg font-bold outline-none ring-riso focus:ring-2"
          />
          {duplicate ? <p className="mt-1 text-sm text-ember">Already in your crew.</p> : null}
          <p className="mt-4 text-sm font-bold">Colour</p>
          <div className="mt-2">
            <Swatches value={color} onChange={setColor} />
          </div>
          <button
            type="button"
            disabled={!draft.trim() || duplicate}
            onClick={() => void save()}
            className="mt-6 min-h-14 w-full rounded-full bg-ink font-display text-lg font-bold text-paper disabled:opacity-40"
          >
            Save to crew
          </button>
        </Sheet>
      ) : null}

      {open
        ? (() => {
            const stats = statsFor(open.name, history);
            const recent = history.filter((entry) => entry.players.some((player) => sameName(player, open.name))).slice(0, 3);
            return (
              <Sheet label={open.name} onClose={() => setOpenId(null)}>
                <div className="flex items-center gap-4">
                  <span key={open.color} className="tab-pop">
                    <Avatar name={open.name} color={open.color} size={72} />
                  </span>
                  <input
                    aria-label="Name"
                    value={rename}
                    maxLength={16}
                    onChange={(event) => setRename(event.target.value)}
                    onBlur={() => commitRename(open)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") (event.target as HTMLInputElement).blur();
                    }}
                    className="min-h-12 min-w-0 flex-1 rounded-2xl bg-transparent px-2 font-display text-3xl font-extrabold tracking-tight outline-none ring-riso focus:bg-ink/5 focus:ring-2"
                  />
                </div>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  <Stat label="Games" value={String(stats.played)} />
                  <Stat label="Wins" value={String(stats.wins)} />
                  <Stat label="Win rate" value={stats.played ? `${stats.rate}%` : "–"} />
                  <Stat label="Streak" value={String(stats.streak)} />
                  <Stat label="Best run" value={String(stats.best)} />
                  <Stat label="Last played" value={stats.last ? whenText(stats.last).split(",")[0] : "–"} />
                </div>
                {stats.favourite ? (
                  <p className="mt-3 rounded-2xl bg-sun/25 px-4 py-3 text-[15px]">
                    Favourite game: <b>{stats.favourite}</b>
                  </p>
                ) : null}
                {recent.length ? (
                  <div className="mt-4">
                    <p className="text-sm font-bold">Recent games</p>
                    <ul className="mt-1 grid gap-1">
                      {recent.map((entry) => (
                        <li key={entry.id} className="flex items-center justify-between gap-2 border-b border-ink/10 py-2 text-[15px] last:border-0">
                          <span className="min-w-0 truncate">
                            <b>{entry.name}</b> <span className="text-ink/55">· {whenText(entry.at)}</span>
                          </span>
                          <span className={`shrink-0 text-sm font-bold ${entry.winners.some((winner) => sameName(winner, open.name)) ? "text-riso" : "text-ink/45"}`}>
                            {entry.winners.some((winner) => sameName(winner, open.name)) ? "Won" : "Played"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <p className="mt-5 text-sm font-bold">Colour</p>
                <div className="mt-2">
                  <Swatches value={open.color} onChange={(next) => void updateCrew({ ...open, color: next })} />
                </div>
                <div className="mt-6 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (!confirm) {
                        buzz("bad");
                        setConfirm(true);
                        return;
                      }
                      void removeCrew(open.id);
                      setOpenId(null);
                    }}
                    className={`min-h-12 rounded-full border-2 font-bold ${confirm ? "border-ember bg-ember text-paper" : "border-ember/60 text-ember"}`}
                  >
                    {confirm ? "Tap to remove" : "Remove"}
                  </button>
                  <button type="button" onClick={() => setOpenId(null)} className="min-h-12 rounded-full bg-ink font-bold text-paper">
                    Done
                  </button>
                </div>
                <p className="mt-2 text-center text-xs text-ink/50">Removing a player keeps their past games in History.</p>
              </Sheet>
            );
          })()
        : null}
    </TabPage>
  );
}
