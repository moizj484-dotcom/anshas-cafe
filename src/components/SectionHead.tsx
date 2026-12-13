export function SectionHead({ index, label, title }: { index: string; label: string; title?: string }) {
  return (
    <div className="border-b border-line py-4">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-accent-strong">{index} / {label}</p>
      {title && <h2 className="mt-6 max-w-[18ch] text-h1 tracking-tight">{title}</h2>}
    </div>
  );
}
