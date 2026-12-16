"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { buzz } from "@/lib/client/haptics";
import { useSettings, type Side } from "@/lib/client/settings";
import { requestFlip } from "../FlipLayer";
import { Icon, Suit, type IconName } from "../Icon";
import { THEME } from "./theme";

type Tab = { label: string; href: string; icon: IconName; slot: number; active: boolean };

export function TabBar() {
  const pathname = usePathname();
  const settings = useSettings();
  const coin = useRef<HTMLSpanElement>(null);
  const side: Side = pathname === "/deck" ? "deck" : pathname === "/" ? "table" : settings.side;
  const theme = THEME[side];
  const other: Side = side === "table" ? "deck" : "table";
  const tabs: Tab[] = [
    { label: "Play", href: theme.path, icon: "dice", slot: 0, active: pathname === "/" || pathname === "/deck" },
    { label: "Crew", href: "/crew", icon: "users", slot: 1, active: pathname === "/crew" },
    { label: "History", href: "/history", icon: "clock", slot: 3, active: pathname === "/history" },
    { label: "Party", href: "/party", icon: "trophy", slot: 4, active: pathname === "/party" },
  ];
  const activeSlot = tabs.find((tab) => tab.active)?.slot;

  return (
    <nav
      aria-label="Main"
      className={`tab-bar-in fixed inset-x-0 bottom-0 z-40 border-t-2 pb-[env(safe-area-inset-bottom)] ${theme.bar}`}
    >
      <div className="relative mx-auto grid h-[72px] max-w-md grid-cols-5">
        {activeSlot !== undefined ? (
          <span
            aria-hidden
            className="absolute top-[52px] h-[3px] w-10 rounded-full transition-[left] duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]"
            style={{ left: `calc(${activeSlot * 20 + 10}% - 20px)`, background: side === "table" ? "#d9361f" : "#2c56d6" }}
          />
        ) : null}
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            onClick={() => buzz("tap")}
            className={`relative flex flex-col items-center justify-start gap-1 pt-3 font-mono text-[10px] font-bold uppercase ${
              tab.active ? "text-ink" : theme.idle
            }`}
            style={{ gridColumnStart: tab.slot + 1 }}
          >
            <span key={tab.active ? "on" : "off"} className={tab.active ? "tab-pop" : ""}>
              <Icon name={tab.icon} size={24} />
            </span>
            {tab.label}
          </Link>
        ))}
        <button
          type="button"
          aria-label={`Flip to the ${other === "deck" ? "Deck" : "Table"} side`}
          onClick={() => {
            requestFlip(other, coin.current?.getBoundingClientRect() ?? null);
          }}
          className={`relative -mt-7 flex flex-col items-center gap-1 font-mono text-[10px] font-bold uppercase ${theme.soft}`}
          style={{ gridColumnStart: 3, gridRowStart: 1 }}
        >
          <span style={{ perspective: 400 }}>
            <span
              ref={coin}
              className={`coin coin-idle grid h-16 w-16 place-items-center rounded-full border-2 border-ink font-display text-[28px] font-black shadow-[3px_3px_0_#1e1b18] ${
                side === "table" ? "bg-riso text-paper" : "bg-cobalt text-paper"
              }`}
            >
              {side === "table" ? "R" : <Suit suit="spade" size={26} />}
            </span>
          </span>
          Flip to {other === "deck" ? "Deck" : "Table"}
        </button>
      </div>
    </nav>
  );
}
