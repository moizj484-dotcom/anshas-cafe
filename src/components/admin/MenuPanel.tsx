"use client";
import { useEffect, useState, type FormEvent } from "react";
import { api } from "@/lib/client-api";
import { formatPKR } from "@/lib/money";
import { CATEGORY_LABEL, DIETARY_LABEL, type CategoryKey, type DietaryKey } from "@/lib/labels";
import { menuItemCreate } from "@/lib/schemas";
import { Button } from "../ui/Button";
import { ConfirmButton } from "../ui/ConfirmButton";
import { Field, inputCls } from "../ui/Field";
import type { AdminMenuItem } from "./types";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
const box = "h-5 w-5 accent-[#A8431F]";

function Row({ item, canDelete, onChanged, onError }: { item: AdminMenuItem; canDelete: boolean; onChanged: () => void; onError: (m: string) => void }) {
  const [rupees, setRupees] = useState(String(item.priceCents / 100)), [busy, setBusy] = useState(false);
  useEffect(() => setRupees(String(item.priceCents / 100)), [item.priceCents]);
  const cents = Math.round(Number(rupees) * 100), dirty = Number.isFinite(cents) && cents >= 0 && cents !== item.priceCents;
  async function patch(body: object) { setBusy(true); try { await api(`/api/admin/menu/${item.id}`, { method: "PATCH", body }); onChanged(); } catch (e) { onError((e as Error).message); } finally { setBusy(false); } }
  async function remove() { setBusy(true); try { await api(`/api/admin/menu/${item.id}`, { method: "DELETE" }); onChanged(); } catch (e) { onError((e as Error).message); setBusy(false); } }
  return (
    <li className="grid gap-3 p-4 md:grid-cols-[1fr_auto_auto_auto] md:items-center">
      <div><p className="font-semibold">{item.name}</p><p className="text-sm text-ink/70">{CATEGORY_LABEL[item.category]}, now {formatPKR(item.priceCents)}</p></div>
      <div className="flex items-center gap-2">
        <label htmlFor={`p-${item.id}`} className="text-sm font-semibold">Rs.</label>
        <input id={`p-${item.id}`} inputMode="decimal" value={rupees} onChange={(e) => setRupees(e.target.value)} className={`${inputCls} w-28`} />
        <Button disabled={!dirty || busy} onClick={() => patch({ priceCents: cents })}>Save price</Button>
      </div>
      <Button variant="ghost" aria-pressed={item.soldOut} disabled={busy} onClick={() => patch({ soldOut: !item.soldOut })}>{item.soldOut ? "Mark available" : "Mark sold out"}</Button>
      {canDelete && <ConfirmButton label="Delete" confirmLabel="Confirm delete" disabled={busy} onConfirm={remove} />}
    </li>
  );
}

export function MenuPanel({ canDelete }: { canDelete: boolean }) {
  const [items, setItems] = useState<AdminMenuItem[] | null>(null), [error, setError] = useState<string | null>(null);
  const load = async () => { try { setItems((await api<{ items: AdminMenuItem[] }>("/api/admin/menu")).items); setError(null); } catch (e) { setError((e as Error).message); } };
  useEffect(() => { void load(); }, []);

  const [f, setF] = useState({ name: "", category: "ESPRESSO_BAR" as CategoryKey, price: "", description: "", tastingNotes: "", origin: "", allergens: "", customizable: false, featured: false });
  const [diet, setDiet] = useState<DietaryKey[]>([]), [errs, setErrs] = useState<Record<string, string[] | undefined>>({}), [saving, setSaving] = useState(false);
  async function create(e: FormEvent) {
    e.preventDefault();
    const parsed = menuItemCreate.safeParse({
      slug: slugify(f.name), name: f.name, description: f.description, tastingNotes: f.tastingNotes || undefined, origin: f.origin || undefined,
      category: f.category, priceCents: Math.round(Number(f.price) * 100), dietary: diet,
      allergens: f.allergens.split(",").map((a) => a.trim()).filter(Boolean), customizable: f.customizable, soldOut: false, featured: f.featured, sortOrder: items?.length ?? 0,
    });
    if (!parsed.success) { setErrs(parsed.error.flatten().fieldErrors); return; }
    setErrs({}); setSaving(true);
    try { await api("/api/admin/menu", { method: "POST", body: parsed.data }); setF({ ...f, name: "", price: "", description: "", tastingNotes: "", origin: "", allergens: "" }); setDiet([]); await load(); }
    catch (er) { setError((er as Error).message); } finally { setSaving(false); }
  }

  return (
    <div className="pt-4">
      {error && <p role="alert" className="mb-3 border border-accent-strong p-3 text-sm font-medium text-accent-strong">{error}</p>}
      <details className="mb-6 border border-line bg-surface">
        <summary className="min-h-11 cursor-pointer px-4 py-3 font-semibold">Add a menu item</summary>
        <form onSubmit={create} noValidate className="px-4 pb-5">
          <Field label="Name" error={errs.name?.[0] ?? errs.slug?.[0]}>{(p) => <input {...p} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className={inputCls} />}</Field>
          <Field label="Category">{(p) => <select {...p} value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as CategoryKey })} className={inputCls}>{(Object.keys(CATEGORY_LABEL) as CategoryKey[]).map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</select>}</Field>
          <Field label="Price (Rs.)" error={errs.priceCents?.[0]}>{(p) => <input {...p} inputMode="decimal" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} className={inputCls} />}</Field>
          <Field label="Description" error={errs.description?.[0]}>{(p) => <textarea {...p} rows={2} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} className={`${inputCls} h-auto py-2`} />}</Field>
          <Field label="Tasting notes (optional)">{(p) => <input {...p} value={f.tastingNotes} onChange={(e) => setF({ ...f, tastingNotes: e.target.value })} className={inputCls} />}</Field>
          <Field label="Origin (optional)">{(p) => <input {...p} value={f.origin} onChange={(e) => setF({ ...f, origin: e.target.value })} className={inputCls} />}</Field>
          <Field label="Allergens, separated by commas">{(p) => <input {...p} value={f.allergens} onChange={(e) => setF({ ...f, allergens: e.target.value })} className={inputCls} />}</Field>
          <fieldset className="mt-4"><legend className="mb-1 text-sm font-semibold">Dietary tags</legend><div className="flex flex-wrap gap-x-5">
            {(Object.keys(DIETARY_LABEL) as DietaryKey[]).map((d) => <label key={d} className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={diet.includes(d)} onChange={() => setDiet((p) => p.includes(d) ? p.filter((x) => x !== d) : [...p, d])} className={box} />{DIETARY_LABEL[d]}</label>)}</div></fieldset>
          <div className="mt-2 flex flex-wrap gap-x-5">
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={f.customizable} onChange={(e) => setF({ ...f, customizable: e.target.checked })} className={box} />Drink with milk, sweetness and shot options</label>
            <label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" checked={f.featured} onChange={(e) => setF({ ...f, featured: e.target.checked })} className={box} />Feature on the home page</label>
          </div>
          <Button type="submit" disabled={saving} className="mt-4">{saving ? "Adding…" : "Add item"}</Button>
        </form>
      </details>
      {items === null ? <p role="status">Loading menu…</p> : items.length === 0 ? <p className="border border-line p-8 text-lg">The menu is empty. Add your first item above.</p> : (
        <ul className="divide-y divide-line border border-line bg-surface">{items.map((i) => <Row key={i.id} item={i} canDelete={canDelete} onChanged={load} onError={setError} />)}</ul>
      )}
    </div>
  );
}
