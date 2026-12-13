"use client";
export function Pills<T extends string>({ legend, name, value, options, onChange }:
  { legend: string; name: string; value: T; options: { value: T; label: string; hint?: string; disabled?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 text-sm font-semibold">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input type="radio" name={name} checked={value === o.value} onChange={() => onChange(o.value)} disabled={o.disabled} className="peer sr-only" />
            <span className="inline-flex min-h-11 items-center gap-1.5 rounded-pill border border-ink/60 px-4 text-sm transition-colors peer-checked:border-ink peer-checked:bg-ink peer-checked:text-canvas peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:cursor-not-allowed peer-disabled:line-through peer-disabled:opacity-40">
              {o.label}{o.hint && <span className="opacity-70">{o.hint}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
