import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "./Icon";

type Variant = "primary" | "ghost" | "paper" | "danger";

const variants: Record<Variant, string> = {
  primary: "bg-gold text-ink shadow-[0_10px_30px_-12px_rgba(244,182,63,0.8)] active:translate-y-px",
  ghost: "border-2 border-cream/30 text-cream active:bg-cream/10",
  paper: "bg-paper text-ink card-shadow active:translate-y-px",
  danger: "bg-ember text-paper active:translate-y-px",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-full px-6 font-display text-lg font-bold tracking-tight transition disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Screen({ children, className = "", tabs = false }: { children: ReactNode; className?: string; tabs?: boolean }) {
  return (
    <main
      className={`felt mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] ${
        tabs ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))]" : "pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      } ${className}`}
    >
      {children}
    </main>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-gold">{children}</p>;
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
              active ? "border-gold bg-gold/15" : "border-cream/15 bg-felt-deep/40"
            }`}
          >
            <span className="block font-display text-lg font-bold">{option.label}</span>
            {option.hint ? <span className="block text-xs text-cream/70">{option.hint}</span> : null}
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
        floating ? "card-shadow border-ember bg-felt-deep text-cream" : "mt-4 border-ember/60 bg-ember/15"
      }`}
    >
      <p>{message}</p>
      <div className="mt-1 flex flex-wrap gap-4">
        {action ? (
          <button type="button" onClick={action.onClick} className="min-h-9 font-bold text-gold underline underline-offset-4">
            {action.label}
          </button>
        ) : null}
        {onDismiss ? (
          <button type="button" onClick={onDismiss} className="min-h-9 font-bold text-cream/80 underline underline-offset-4">
            Dismiss
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function DemoBadge({ label = "Demo" }: { label?: string }) {
  return (
    <span className="whitespace-nowrap rounded-full border border-gold/50 bg-gold/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold">
      {label}
    </span>
  );
}

export function TopBar({ back, badge, menu }: { back?: { label: string; onClick: () => void }; badge?: ReactNode; menu: ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2">
      {back ? (
        <button type="button" onClick={back.onClick} className="min-h-11 pr-2 text-sm font-bold text-cream/70">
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
