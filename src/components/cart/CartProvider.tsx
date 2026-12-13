"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from "react";
import type { OrderOptions } from "@/lib/schemas";
import { unitPriceCents } from "@/lib/pricing";
import { CartDrawer } from "./CartDrawer";

export type CartLine = { key: string; menuItemId: string; name: string; baseCents: number; quantity: number; options?: OrderOptions };
type Action =
  | { type: "hydrate"; lines: CartLine[] } | { type: "add"; line: CartLine }
  | { type: "qty"; key: string; quantity: number } | { type: "remove"; key: string } | { type: "clear" };

const MAX_QTY = 20, MAX_LINES = 30, STORAGE_KEY = "ac-cart-v1";

function reducer(s: CartLine[], a: Action): CartLine[] {
  switch (a.type) {
    case "hydrate": return a.lines;
    case "add": {
      const ex = s.find((l) => l.key === a.line.key);
      if (ex) return s.map((l) => (l.key === ex.key ? { ...l, quantity: Math.min(MAX_QTY, l.quantity + a.line.quantity) } : l));
      return [...s, a.line].slice(0, MAX_LINES);
    }
    case "qty": return a.quantity <= 0 ? s.filter((l) => l.key !== a.key) : s.map((l) => (l.key === a.key ? { ...l, quantity: Math.min(MAX_QTY, a.quantity) } : l));
    case "remove": return s.filter((l) => l.key !== a.key);
    case "clear": return [];
  }
}

const isLine = (l: unknown): l is CartLine => {
  const x = l as CartLine;
  return !!x && typeof x.key === "string" && typeof x.menuItemId === "string" && typeof x.name === "string" &&
    Number.isInteger(x.baseCents) && Number.isInteger(x.quantity) && x.quantity >= 1 && x.quantity <= MAX_QTY &&
    (x.options === undefined || typeof x.options === "object");
};

export const lineKey = (id: string, o?: OrderOptions) => (o ? `${id}:${JSON.stringify(o)}` : id);

type Ctx = {
  lines: CartLine[]; count: number; subtotalCents: number; isOpen: boolean;
  add: (l: Omit<CartLine, "key">) => void; setQty: (key: string, q: number) => void; remove: (key: string) => void; clear: () => void;
  open: () => void; close: () => void;
};
const CartCtx = createContext<Ctx | null>(null);
export const useCart = () => { const c = useContext(CartCtx); if (!c) throw new Error("useCart outside CartProvider"); return c; };

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, dispatch] = useReducer(reducer, []);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (Array.isArray(parsed)) dispatch({ type: "hydrate", lines: parsed.filter(isLine).slice(0, MAX_LINES) });
    } catch { /* storage unavailable or corrupt: start with an empty cart */ }
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (!hydrated) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch { /* private mode / quota */ }
  }, [lines, hydrated]);

  const add = useCallback((l: Omit<CartLine, "key">) => dispatch({ type: "add", line: { ...l, key: lineKey(l.menuItemId, l.options) } }), []);
  const value = useMemo<Ctx>(() => ({
    lines, isOpen,
    count: lines.reduce((n, l) => n + l.quantity, 0),
    subtotalCents: lines.reduce((n, l) => n + unitPriceCents(l.baseCents, l.options) * l.quantity, 0),
    add, setQty: (key, quantity) => dispatch({ type: "qty", key, quantity }), remove: (key) => dispatch({ type: "remove", key }),
    clear: () => dispatch({ type: "clear" }), open: () => setOpen(true), close: () => setOpen(false),
  }), [lines, isOpen, add]);

  return <CartCtx.Provider value={value}>{children}<CartDrawer /></CartCtx.Provider>;
}
