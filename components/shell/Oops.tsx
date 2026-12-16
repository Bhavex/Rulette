import Link from "next/link";
import type { ReactNode } from "react";
import { Rulo, type RuloMood } from "../Rulo";

export function Oops({
  code,
  heading,
  body,
  mood,
  bubble,
  children,
}: {
  code: string;
  heading: string;
  body: string;
  mood: RuloMood;
  bubble: string;
  children?: ReactNode;
}) {
  return (
    <main id="main" className="felt flex min-h-dvh flex-col items-center justify-center px-6 py-10 text-center text-ink">
      <p className="font-mono text-[11px] font-bold uppercase tracking-[0.06em] text-riso">{code}</p>
      <div className="relative mt-4">
        <span className="print-box absolute -left-24 top-2 rotate-[-6deg] rounded-[18px_18px_4px_18px] bg-sun px-3 py-2 font-display text-lg font-black">
          {bubble}
        </span>
        <Rulo mood={mood} style="strict" size={170} />
      </div>
      <h1 className="mt-4 max-w-[320px] font-display text-[44px] font-black leading-[0.95] tracking-[-0.03em]">{heading}</h1>
      <p className="mt-3 max-w-[300px] text-base leading-snug text-ink/70">{body}</p>
      <div className="mt-8 flex w-full max-w-[300px] flex-col gap-3">
        {children}
        <Link
          href="/"
          className="print-button inline-flex min-h-14 items-center justify-center rounded-2xl bg-riso px-6 font-display text-lg font-extrabold text-paper"
        >
          Back to the table
        </Link>
      </div>
    </main>
  );
}
