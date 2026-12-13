"use client";
import { useState } from "react";
import { Tag } from "../ui/Tag";
import { Magnetic } from "../ui/Magnetic";
import { Button } from "../ui/Button";
import { useCart } from "../cart/CartProvider";
import { formatPKR } from "@/lib/money";
import { CATEGORY_LABEL, DIETARY_LABEL } from "@/lib/labels";
import type { MenuItemDTO } from "@/lib/types";

export function MenuCard({ item, onCustomize }: { item: MenuItemDTO; onCustomize: (i: MenuItemDTO) => void }) {
  const cart = useCart();
  const [open, setOpen] = useState(false), [added, setAdded] = useState(false);
  const panelId = `${item.slug}-details`;
  const hasDetails = !!(item.tastingNotes || item.origin || item.allergens.length);

  function add() {
    if (item.customizable) return onCustomize(item);
    cart.add({ menuItemId: item.id, name: item.name, baseCents: item.priceCents, quantity: 1 });
    setAdded(true); setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article id={item.slug} className="group flex h-full scroll-mt-24 flex-col bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm text-ink/70">{CATEGORY_LABEL[item.category]}</p>
        <p className="font-semibold tabular-nums">{formatPKR(item.priceCents)}</p>
      </div>
      <h3 className="mt-3 text-3xl leading-none tracking-tight">{item.name}</h3>
      <p className="mt-3 max-w-[48ch] text-[15px] leading-relaxed">{item.description}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">{item.dietary.map((d) => <Tag key={d}>{DIETARY_LABEL[d]}</Tag>)}</div>

      {hasDetails && (
        <div className="mt-4">
          <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)} className="min-h-11 text-sm font-semibold underline underline-offset-4 hover:text-accent-strong">
            {open ? "Hide details" : "Tasting notes and allergens"}
          </button>
          <div id={panelId} data-open={open} className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-spring group-hover:grid-rows-[1fr] group-focus-within:grid-rows-[1fr] data-[open=true]:grid-rows-[1fr]">
            <dl className="overflow-hidden text-sm">
              {item.tastingNotes && <div className="pt-2"><dt className="font-semibold">Tasting notes</dt><dd>{item.tastingNotes}</dd></div>}
              {item.origin && <div className="pt-2"><dt className="font-semibold">Origin</dt><dd>{item.origin}</dd></div>}
              <div className="py-2"><dt className="font-semibold">Contains</dt><dd>{item.allergens.length ? item.allergens.join(", ") : "No listed allergens"}</dd></div>
            </dl>
          </div>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
        <p className={`text-sm font-semibold ${item.soldOut ? "text-ink/60" : "text-sage"}`}>{item.soldOut ? "Sold out" : "Available today"}</p>
        <Magnetic>
          <Button onClick={add} disabled={item.soldOut} aria-label={`${item.customizable ? "Customize and add" : "Add"} ${item.name}`}>
            {added ? "Added" : item.customizable ? "Customize" : "Add"}
          </Button>
        </Magnetic>
      </div>
    </article>
  );
}
