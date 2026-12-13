"use client";

import { useState } from "react";

export type MenuItem = { label: string; hint?: string; onSelect: () => void; danger?: boolean };
export type MenuToggle = { label: string; hint: string; on: boolean; onToggle: () => void };

export function Menu({ status, toggles, items }: { status: string; toggles: MenuToggle[]; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const [howTo, setHowTo] = useState(false);

  function close() {
    setOpen(false);
    setHowTo(false);
  }

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 border-cream/30 text-cream active:bg-cream/10"
      >
        <span aria-hidden className="grid gap-[5px]">
          <span className="block h-0.5 w-5 rounded bg-current" />
          <span className="block h-0.5 w-5 rounded bg-current" />
          <span className="block h-0.5 w-5 rounded bg-current" />
        </span>
      </button>
      {open ? (
        <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-felt-deep/70 backdrop-blur-sm" onClick={close}>
          <div
            role="dialog"
            aria-label="Menu"
            onClick={(event) => event.stopPropagation()}
            className="sheet mx-auto w-full max-w-md rounded-t-[32px] bg-paper px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 text-ink"
          >
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink/15" />
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-2xl font-extrabold tracking-tight">Menu</p>
              <span className="rounded-full bg-felt/10 px-3 py-1 text-xs font-bold text-felt">{status}</span>
            </div>
            {howTo ? (
              <div className="grid gap-3 pb-2">
                {[
                  ["Snap the table", "Empty your pockets: coins, keys, caps, pens, cards. Take one photo from above."],
                  ["Pick a game", "You get three fresh ideas. Tap the one that sounds fun, and Rulette writes the rules."],
                  ["Lay the phone face-up", "It keeps score and shows whose turn it is. Hold the mic to ask a rules question."],
                  ["Snap to settle", "Arguing about a close call? Photograph the table and the referee decides."],
                ].map(([title, text], index) => (
                  <div key={title} className="flex gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-gold font-display font-extrabold">
                      {index + 1}
                    </span>
                    <p className="text-[15px] leading-snug">
                      <span className="block font-display font-bold">{title}</span>
                      <span className="text-ink/70">{text}</span>
                    </p>
                  </div>
                ))}
                <button type="button" onClick={() => setHowTo(false)} className="mt-2 min-h-12 rounded-full bg-ink/5 font-bold">
                  Back
                </button>
              </div>
            ) : (
              <div className="grid gap-2">
                {toggles.map((toggle) => (
                  <button
                    key={toggle.label}
                    type="button"
                    role="switch"
                    aria-checked={toggle.on}
                    onClick={toggle.onToggle}
                    className="flex min-h-14 items-center justify-between gap-3 rounded-2xl bg-ink/5 px-4 py-2 text-left"
                  >
                    <span>
                      <span className="block font-display text-lg font-bold">{toggle.label}</span>
                      <span className="block text-sm text-ink/60">{toggle.hint}</span>
                    </span>
                    <span className={`relative h-7 w-12 shrink-0 rounded-full transition ${toggle.on ? "bg-felt" : "bg-ink/20"}`}>
                      <span
                        className={`absolute top-1 h-5 w-5 rounded-full bg-paper shadow transition-all ${toggle.on ? "left-6" : "left-1"}`}
                      />
                    </span>
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setHowTo(true)}
                  className="flex min-h-14 items-center rounded-2xl px-4 text-left font-display text-lg font-bold active:bg-ink/5"
                >
                  How Rulette works
                </button>
                {items.map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      close();
                      item.onSelect();
                    }}
                    className={`flex min-h-14 flex-col justify-center rounded-2xl px-4 text-left active:bg-ink/5 ${item.danger ? "text-ember" : ""}`}
                  >
                    <span className="font-display text-lg font-bold">{item.label}</span>
                    {item.hint ? <span className="text-sm text-ink/60">{item.hint}</span> : null}
                  </button>
                ))}
                <button type="button" onClick={close} className="mt-1 min-h-12 rounded-full bg-ink font-bold text-paper">
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
