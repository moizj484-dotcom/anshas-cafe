"use client";
import { useId } from "react";

export const inputCls = "h-11 w-full border border-ink/60 bg-surface px-3 text-base";

export function Field({ label, error, children }: { label: string; error?: string; children: (p: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => React.ReactNode }) {
  const id = useId(), eid = `${id}-e`;
  return (
    <div className="mt-4">
      <label htmlFor={id} className="mb-1 block text-sm font-semibold">{label}</label>
      {children({ id, "aria-describedby": error ? eid : undefined, "aria-invalid": error ? true : undefined })}
      {error && <p id={eid} className="mt-1 text-sm font-medium text-accent-strong">{error}</p>}
    </div>
  );
}
