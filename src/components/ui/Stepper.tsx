"use client";
export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center border border-ink/60">
      <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="h-11 w-11 text-lg hover:bg-ink hover:text-canvas disabled:opacity-30">−</button>
      <output aria-live="polite" className="w-10 text-center font-semibold tabular-nums">{value}</output>
      <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="h-11 w-11 text-lg hover:bg-ink hover:text-canvas disabled:opacity-30">+</button>
    </div>
  );
}
