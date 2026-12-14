"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";

export function Sheet({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  return createPortal(
    <div className="backdrop-in fixed inset-0 z-[70] flex flex-col justify-end bg-black/55 backdrop-blur-sm" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(event) => event.stopPropagation()}
        className="sheet mx-auto max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-t-[32px] bg-paper px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 text-ink"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-ink/15" />
        {children}
      </div>
    </div>,
    document.body,
  );
}
