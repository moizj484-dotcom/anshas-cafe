"use client";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MenuCard } from "./MenuCard";
import { CustomizeSheet } from "./CustomizeSheet";
import { CATEGORY_LABEL, DIETARY_LABEL, type CategoryKey, type DietaryKey } from "@/lib/labels";
import type { MenuItemDTO } from "@/lib/types";

const chip = (on: boolean) => `min-h-11 rounded-pill border px-4 text-sm font-semibold transition-colors ${on ? "border-ink bg-ink text-canvas" : "border-ink/60 hover:border-ink"}`;

export function MenuExplorer({ items }: { items: MenuItemDTO[] }) {
  const [cat, setCat] = useState<CategoryKey | "ALL">("ALL");
  const [diet, setDiet] = useState<DietaryKey[]>([]);
  const [custom, setCustom] = useState<MenuItemDTO | null>(null);
  const shown = useMemo(() => items.filter((i) => (cat === "ALL" || i.category === cat) && diet.every((d) => i.dietary.includes(d))), [items, cat, diet]);
  const toggle = (d: DietaryKey) => setDiet((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]));

  return (
    <div>
      <div className="grid gap-5 border-b border-line py-6 lg:grid-cols-[1fr_auto]">
        <div role="group" aria-label="Category" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={cat === "ALL"} onClick={() => setCat("ALL")} className={chip(cat === "ALL")}>All</button>
          {(Object.keys(CATEGORY_LABEL) as CategoryKey[]).map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={chip(cat === c)}>{CATEGORY_LABEL[c]}</button>
          ))}
        </div>
        <div role="group" aria-label="Dietary preferences" className="flex flex-wrap gap-2">
          {(["VEGAN", "NUT_FREE", "DAIRY_FREE"] as DietaryKey[]).map((d) => (
            <button key={d} type="button" aria-pressed={diet.includes(d)} onClick={() => toggle(d)}
              className={`min-h-11 rounded-pill border px-4 text-sm font-semibold transition-colors ${diet.includes(d) ? "border-sage bg-sage text-white" : "border-sage text-sage hover:bg-sage/10"}`}>
              {DIETARY_LABEL[d]}
            </button>
          ))}
        </div>
      </div>
      <p className="py-3 text-sm text-ink/70" role="status">{shown.length} {shown.length === 1 ? "item" : "items"}</p>

      {shown.length === 0 ? (
        <div className="border border-line p-8">
          <p className="font-display text-3xl tracking-tight">Nothing matches those filters.</p>
          <button type="button" onClick={() => { setCat("ALL"); setDiet([]); }} className="mt-3 min-h-11 font-semibold underline underline-offset-4 hover:text-accent-strong">Clear filters</button>
        </div>
      ) : (
        <motion.div layout className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3 [&>*]:border-b [&>*]:border-r [&>*]:border-line">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((i) => (
              <motion.div key={i.id} layout transition={{ type: "spring", stiffness: 380, damping: 34 }}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <MenuCard item={i} onCustomize={setCustom} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
      <CustomizeSheet item={custom} onClose={() => setCustom(null)} />
    </div>
  );
}
