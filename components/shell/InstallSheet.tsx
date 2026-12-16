"use client";

import { isIOS, promptInstall, useInstalled, useInstallPrompt } from "@/lib/client/install";
import { closeInstall } from "@/lib/client/shell";
import { Icon } from "../Icon";

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl bg-ink/5 px-3 py-2.5">
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink text-sm font-bold text-paper">{n}</span>
      <span className="flex flex-1 items-center justify-between gap-2 text-[15px]">{children}</span>
    </li>
  );
}

export function InstallSheet() {
  const prompt = useInstallPrompt();
  const installed = useInstalled();
  const ios = isIOS();

  return (
    <div className="backdrop-in fixed inset-0 z-[96] flex flex-col justify-end bg-felt-deep/70 backdrop-blur-sm" onClick={closeInstall}>
      <div
        role="dialog"
        aria-label="Install Rulette"
        onClick={(event) => event.stopPropagation()}
        className="sheet mx-auto w-full max-w-md rounded-t-[32px] bg-paper px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 text-ink"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink/15" />
        <div className="flex items-center gap-4">
          <img src="/icons/icon-192.png" alt="" className="h-16 w-16 shrink-0 rounded-2xl" />
          <div>
            <p className="font-display text-2xl font-extrabold leading-tight tracking-tight">
              {installed ? "Rulette is installed" : "Put Rulette on your home screen"}
            </p>
            <p className="mt-1 text-sm text-ink/65">Opens full screen. Deck games work with no signal.</p>
          </div>
        </div>
        {installed ? null : prompt ? (
          <button
            type="button"
            onClick={async () => {
              if (await promptInstall()) closeInstall();
            }}
            className="mt-5 flex min-h-14 w-full items-center justify-center gap-2 rounded-full border-2 border-ink bg-riso font-display text-lg font-bold text-paper shadow-[4px_4px_0_#1e1b18]"
          >
            <Icon name="download" size={20} />
            Install app
          </button>
        ) : ios ? (
          <>
            <p className="mt-5 text-[11px] font-bold font-mono uppercase tracking-[0.06em] text-riso">In Safari</p>
            <ol className="mt-2 grid gap-2">
              <Step n={1}>
                Tap the Share button
                <Icon name="share" size={22} className="text-[#2a5bd7]" />
              </Step>
              <Step n={2}>
                Choose Add to Home Screen
                <Icon name="plus" size={22} />
              </Step>
              <Step n={3}>Tap Add. Rulette lands next to your apps.</Step>
            </ol>
          </>
        ) : (
          <p className="mt-5 rounded-2xl bg-ink/5 px-4 py-3 text-[15px] leading-snug">
            Open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.
          </p>
        )}
        <button type="button" onClick={closeInstall} className="mt-3 min-h-12 w-full rounded-full font-bold text-ink/65">
          {installed ? "Close" : "Maybe later"}
        </button>
      </div>
    </div>
  );
}
