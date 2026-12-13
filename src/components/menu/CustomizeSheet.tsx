"use client";
import { useState } from "react";
import { Sheet } from "../ui/Sheet";
import { Pills } from "../ui/Pills";
import { Stepper } from "../ui/Stepper";
import { Button } from "../ui/Button";
import { useCart } from "../cart/CartProvider";
import { DEFAULT_OPTIONS, unitPriceCents } from "@/lib/pricing";
import { UPCHARGES } from "@/lib/config";
import { formatPKR } from "@/lib/money";
import { MILK_LABEL, SWEET_LABEL } from "@/lib/labels";
import type { OrderOptions } from "@/lib/schemas";
import type { MenuItemDTO } from "@/lib/types";

export function CustomizeSheet({ item, onClose }: { item: MenuItemDTO | null; onClose: () => void }) {
  return <Sheet open={!!item} onClose={onClose} title={item?.name ?? "Customize"} side="center">{item && <Form key={item.id} item={item} onClose={onClose} />}</Sheet>;
}

function Form({ item, onClose }: { item: MenuItemDTO; onClose: () => void }) {
  const cart = useCart();
  const [o, setO] = useState<OrderOptions>(DEFAULT_OPTIONS);
  const [qty, setQty] = useState(1);
  const set = <K extends keyof OrderOptions>(k: K, v: OrderOptions[K]) => setO((p) => ({ ...p, [k]: v }));
  const total = unitPriceCents(item.priceCents, o) * qty;
  const up = (c: number) => (c > 0 ? `+${formatPKR(c)}` : undefined);

  return (
    <div className="p-5">
      <p className="text-ink/80">{item.description}</p>
      <Pills legend="Milk" name="milk" value={o.milk} onChange={(v) => set("milk", v)}
        options={(Object.keys(MILK_LABEL) as (keyof typeof MILK_LABEL)[]).map((k) => ({ value: k, label: MILK_LABEL[k], hint: up(UPCHARGES.milk[k]) }))} />
      <Pills legend="Sweetness" name="sweetness" value={o.sweetness} onChange={(v) => set("sweetness", v)}
        options={(Object.keys(SWEET_LABEL) as (keyof typeof SWEET_LABEL)[]).map((k) => ({ value: k, label: SWEET_LABEL[k] }))} />
      <div className="mt-5 flex items-center justify-between">
        <div><p className="text-sm font-semibold">Extra shots</p><p className="text-sm text-ink/70">{formatPKR(UPCHARGES.extraShotCents)} each</p></div>
        <Stepper label="extra shots" value={o.extraShots} min={0} max={3} onChange={(n) => set("extraShots", n)} />
      </div>
      <label className="mt-5 flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" checked={o.warmUp} onChange={(e) => set("warmUp", e.target.checked)} className="h-5 w-5 accent-[#A8431F]" />
        <span className="text-sm font-semibold">Warm it up (for pastries and takeaway)</span>
      </label>
      <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
        <Stepper label="quantity" value={qty} min={1} max={20} onChange={setQty} />
        <p className="text-xl font-semibold tabular-nums" aria-live="polite">{formatPKR(total)}</p>
      </div>
      <Button className="mt-4 w-full" onClick={() => { cart.add({ menuItemId: item.id, name: item.name, baseCents: item.priceCents, quantity: qty, options: o }); onClose(); }}>
        Add to order
      </Button>
    </div>
  );
}
