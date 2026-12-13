"use client";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Sheet } from "../ui/Sheet";
import { Stepper } from "../ui/Stepper";
import { Field, inputCls } from "../ui/Field";
import { Button, buttonClass } from "../ui/Button";
import { useCart } from "./CartProvider";
import { orderCreate } from "@/lib/schemas";
import { unitPriceCents } from "@/lib/pricing";
import { formatPKR } from "@/lib/money";
import { pickupSlots } from "@/lib/hours";
import { CAFE } from "@/lib/config";
import { MILK_LABEL, SWEET_LABEL } from "@/lib/labels";

type Receipt = { trackingId: string; pickupAt: string; totalCents: number };
type Errors = Record<string, string[] | undefined>;
const fmtSlot = (d: Date) => d.toLocaleString("en-GB", { timeZone: CAFE.timezone, weekday: "short", hour: "numeric", minute: "2-digit", hour12: true });

export function CartDrawer() {
  const cart = useCart();
  const [name, setName] = useState(""), [phone, setPhone] = useState(""), [notes, setNotes] = useState("");
  const [slots, setSlots] = useState<Date[]>([]), [slot, setSlot] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "error" | "done">("idle");
  const [error, setError] = useState<string | null>(null), [fields, setFields] = useState<Errors>({});
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  useEffect(() => {
    if (!cart.isOpen) return;
    const s = pickupSlots(new Date());
    setSlots(s);
    setSlot((p) => (s.some((x) => x.toISOString() === p) ? p : s[0]?.toISOString() ?? ""));
  }, [cart.isOpen]);

  function close() { cart.close(); if (status === "done") { setStatus("idle"); setReceipt(null); } }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    const parsed = orderCreate.safeParse({
      customerName: name, phone, pickupAt: slot, notes: notes || undefined,
      items: cart.lines.map((l) => ({ menuItemId: l.menuItemId, quantity: l.quantity, ...(l.options ? { options: l.options } : {}) })),
    });
    if (!parsed.success) { setFields(parsed.error.flatten().fieldErrors); return; }
    setFields({}); setStatus("submitting");
    try {
      const res = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fields) setFields(data.fields);
        setError(res.status === 429 ? "Too many orders from this device. Please wait a few minutes." : data.error ?? "Something went wrong. Please try again.");
        setStatus("error"); return;
      }
      setReceipt(data.order); setStatus("done"); cart.clear(); setNotes("");
    } catch {
      setError("Couldn't reach the server. Check your connection and try again."); setStatus("error");
    }
  }

  const busy = status === "submitting";
  return (
    <Sheet open={cart.isOpen} onClose={close} title={status === "done" ? "Order placed" : "Your order"}>
      {status === "done" && receipt ? (
        <div className="p-5">
          <p className="text-sm font-semibold">Your tracking ID</p>
          <p className="mt-1 font-display text-5xl tracking-tight" aria-label={`Tracking ID ${receipt.trackingId.split("").join(" ")}`}>{receipt.trackingId}</p>
          <p className="mt-4">Pickup {fmtSlot(new Date(receipt.pickupAt))}. Total {formatPKR(receipt.totalCents)}, paid at the counter.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={`/order/${receipt.trackingId}`} onClick={close} className={buttonClass("primary")}>Track this order</Link>
            <Button variant="ghost" onClick={close}>Close</Button>
          </div>
        </div>
      ) : cart.lines.length === 0 ? (
        <div className="p-5">
          <p className="font-display text-3xl tracking-tight">Nothing here yet.</p>
          <p className="mt-2">Pick a drink or a bake from the menu and it will show up here.</p>
          <Link href="/menu" onClick={close} className={buttonClass("primary", "mt-6")}>Browse the menu</Link>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className="p-5">
          <ul className="divide-y divide-line border-y border-line">
            {cart.lines.map((l) => (
              <li key={l.key} className="py-4">
                <div className="flex justify-between gap-3">
                  <p className="font-semibold">{l.name}</p>
                  <p className="tabular-nums">{formatPKR(unitPriceCents(l.baseCents, l.options) * l.quantity)}</p>
                </div>
                {l.options && (
                  <p className="mt-0.5 text-sm text-ink/70">
                    {MILK_LABEL[l.options.milk]} milk, {SWEET_LABEL[l.options.sweetness].toLowerCase()} sweetness
                    {l.options.extraShots > 0 && `, +${l.options.extraShots} shot${l.options.extraShots > 1 ? "s" : ""}`}{l.options.warmUp && ", warmed up"}
                  </p>
                )}
                <div className="mt-2 flex items-center justify-between">
                  <Stepper label={`${l.name} quantity`} value={l.quantity} min={1} max={20} onChange={(q) => cart.setQty(l.key, q)} />
                  <button type="button" onClick={() => cart.remove(l.key)} className="min-h-11 px-2 text-sm font-semibold underline underline-offset-4 hover:text-accent-strong">Remove</button>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex justify-between text-lg font-semibold"><span>Subtotal</span><span className="tabular-nums">{formatPKR(cart.subtotalCents)}</span></p>
          <p className="text-sm text-ink/70">Final price is confirmed when you place the order. Pay at pickup.</p>

          <Field label="Name" error={fields.customerName?.[0]}>{(p) => <input {...p} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputCls} />}</Field>
          <Field label="Phone" error={fields.phone?.[0]}>{(p) => <input {...p} value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" className={inputCls} />}</Field>
          <Field label="Pickup time" error={fields.pickupAt?.[0]}>
            {(p) => slots.length === 0
              ? <p {...p} className="border border-line bg-surface p-3 text-sm">No pickup times are available right now.</p>
              : <select {...p} value={slot} onChange={(e) => setSlot(e.target.value)} className={inputCls}>{slots.map((s) => <option key={s.toISOString()} value={s.toISOString()}>{fmtSlot(s)}</option>)}</select>}
          </Field>
          <Field label="Order notes (optional)" error={fields.notes?.[0]}>{(p) => <textarea {...p} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={300} rows={2} className={`${inputCls} h-auto py-2`} />}</Field>

          {error && <p role="alert" className="mt-4 border border-accent-strong p-3 text-sm font-medium text-accent-strong">{error}</p>}
          {fields.items && <p role="alert" className="mt-2 text-sm font-medium text-accent-strong">{fields.items[0]}</p>}
          <button type="submit" disabled={busy || slots.length === 0} className={buttonClass("primary", "mt-6 w-full")}>{busy ? "Placing order…" : "Place order"}</button>
        </form>
      )}
    </Sheet>
  );
}
