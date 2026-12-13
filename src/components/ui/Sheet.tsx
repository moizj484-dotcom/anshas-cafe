"use client";
import { useEffect, useId, useRef } from "react";

/** Native <dialog>: browser-provided focus trap, Esc to close, inert background. */
export function Sheet({ open, onClose, title, side = "right", children }:
  { open: boolean; onClose: () => void; title: string; side?: "right" | "center"; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={titleId} onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className={`sheet ${side === "right" ? "sheet-right" : "sheet-center"}`}>
      {open && (
        <div className="flex h-full max-h-[inherit] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h2 id={titleId} className="text-2xl tracking-tight">{title}</h2>
            <button type="button" onClick={onClose} aria-label="Close" className="h-11 w-11 text-2xl leading-none hover:bg-ink hover:text-canvas">×</button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </div>
      )}
    </dialog>
  );
}
