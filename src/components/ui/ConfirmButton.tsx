"use client";
import { useEffect, useState } from "react";

/** Two-step destructive action without native confirm(): first click arms it, second click confirms. */
export function ConfirmButton({ label, confirmLabel = "Confirm", onConfirm, disabled }: { label: string; confirmLabel?: string; onConfirm: () => void; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
  return (
    <button type="button" disabled={disabled} onClick={() => { if (armed) { setArmed(false); onConfirm(); } else setArmed(true); }}
      className={`min-h-11 rounded-pill border px-4 text-sm font-semibold disabled:opacity-40 ${armed ? "border-accent-strong bg-accent-strong text-white" : "border-ink/60 hover:border-ink"}`}>
      {armed ? confirmLabel : label}
    </button>
  );
}
