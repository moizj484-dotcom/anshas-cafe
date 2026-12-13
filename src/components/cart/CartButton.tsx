"use client";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";

export function CartButton() {
  const { count, open } = useCart();
  if (usePathname().startsWith("/admin")) return null;
  return (
    <button type="button" onClick={open} className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-ink px-4 text-sm font-semibold hover:bg-ink hover:text-canvas">
      Order
      <span aria-live="polite" className="inline-flex h-6 min-w-6 items-center justify-center rounded-pill bg-accent-strong px-1.5 text-xs text-white">
        {count}<span className="sr-only"> items in your order</span>
      </span>
    </button>
  );
}
