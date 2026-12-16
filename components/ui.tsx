import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "./Icon";

type Variant = "primary" | "ghost" | "paper" | "danger";

const variants: Record<Variant, string> = {
  primary: "print-button bg-[var(--accent)] text-paper",
  ghost: "border-2 border-ink bg-paper/60 text-ink active:bg-sun",
  paper: "print-button bg-paper text-ink",
  danger: "print-button bg-ember text-paper",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl px-6 font-display text-lg font-extrabold tracking-tight disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Screen({ children, className = "", tabs = false }: { children: ReactNode; className?: string; tabs?: boolean }) {
  return (
    <main
      id="main"
      className={`felt mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] ${
        tabs ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))]" : "pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      } ${className}`}
    >
      {children}
    </main>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-xs font-bold font-mono uppercase tracking-[0.06em] text-riso">{children}</p>;
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={`rounded-2xl border-2 px-3 py-3 text-left transition ${
              active ? "border-ink bg-sun shadow-[3px_3px_0_var(--accent)]" : "border-ink/60 bg-paper"
            }`}
          >
            <span className="block font-display text-lg font-bold">{option.label}</span>
            {option.hint ? <span className="block text-xs text-ink/70">{option.hint}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

export function ErrorNote({
  message,
  onDismiss,
  action,
  floating = false,
}: {
  message: string;
  onDismiss?: () => void;
  action?: { label: string; onClick: () => void };
  floating?: boolean;
}) {
  return (
    <div
      role="alert"
      className={`rounded-2xl border px-4 py-3 text-sm ${
        floating ? "border-2 border-ink bg-paper text-ink shadow-[4px_4px_0_var(--color-ember)]" : "mt-4 border-2 border-ember bg-paper"
      }`}
    >
      <p>{message}</p>
      <div className="mt-1 flex flex-wrap gap-4">
        {action ? (
          <button type="button" onClick={action.onClick} className="min-h-9 font-bold text-ember underline underline-offset-4">
            {action.label}
          </button>
        ) : null}
        {onDismiss ? (
          <button type="button" onClick={onDismiss} className="min-h-9 font-bold text-ink/80 underline underline-offset-4">
            Dismiss
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function DemoBadge({ label = "Demo" }: { label?: string }) {
  return (
    <span className="whitespace-nowrap rounded-md border-2 border-ink bg-sun px-2 py-0.5 font-mono text-[11px] font-bold uppercase text-ink">
      {label}
    </span>
  );
}

export function TopBar({ back, badge, menu }: { back?: { label: string; onClick: () => void }; badge?: ReactNode; menu: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      {back ? (
        <button type="button" onClick={back.onClick} className="min-h-11 pr-2 text-sm font-bold text-ink/70">
          <Icon name="left" size={16} className="mr-1 -mt-0.5" />
          {back.label}
        </button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">
        {badge}
        {menu}
      </div>
    </div>
  );
}
