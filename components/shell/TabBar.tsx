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
      className={`tab-bar-in fixed inset-x-0 bottom-0 z-40 border-t backdrop-blur-md pb-[env(safe-area-inset-bottom)] ${theme.bar}`}
    >
      <div className="relative mx-auto grid h-[72px] max-w-md grid-cols-5">
        {activeSlot !== undefined ? (
          <span
            aria-hidden
            className={`absolute top-2 h-10 w-14 rounded-2xl transition-[left] duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)] ${theme.glow}`}
            style={{ left: `calc(${activeSlot * 20 + 10}% - 28px)` }}
          />
        ) : null}
        {tabs.map((tab) => (
          <Link
            key={tab.label}
            href={tab.href}
            aria-current={tab.active ? "page" : undefined}
            onClick={() => buzz("tap")}
            className={`relative flex flex-col items-center justify-start gap-1 pt-3 text-[11px] font-bold ${
              tab.active ? theme.accent : theme.idle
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
            buzz("good");
            requestFlip(other, coin.current?.getBoundingClientRect() ?? null);
          }}
          className={`relative -mt-7 flex flex-col items-center gap-1 text-[11px] font-bold ${theme.soft}`}
          style={{ gridColumnStart: 3, gridRowStart: 1 }}
        >
          <span style={{ perspective: 400 }}>
            <span
              ref={coin}
              className="coin coin-idle grid h-16 w-16 place-items-center rounded-full font-display text-2xl font-extrabold"
              style={{
                background:
                  side === "table"
                    ? "radial-gradient(circle at 35% 30%, #ffe08a, #f4b63f 45%, #b9801c 100%)"
                    : "radial-gradient(circle at 35% 30%, #f6d48c, #d9a441 45%, #8f6419 100%)",
                color: side === "table" ? "#0d3a2b" : "#6b1424",
                boxShadow: `0 0 0 5px ${side === "table" ? "#072419" : "#2b060e"}, 0 10px 24px -6px rgba(244,182,63,0.7)`,
              }}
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
