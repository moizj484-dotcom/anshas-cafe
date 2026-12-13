import Link from "next/link";
import { CartButton } from "../cart/CartButton";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="mx-auto flex h-16 max-w-[90rem] items-center justify-between px-gutter">
        <Link href="/" className="font-display text-2xl font-semibold tracking-tight">Ansha&rsquo;s Cafe</Link>
        <nav aria-label="Primary" className="flex items-center gap-1 sm:gap-6">
          <Link href="/menu" className="px-2 py-3 text-sm font-semibold hover:text-accent-strong">Menu</Link>
          <Link href="/reserve" className="px-2 py-3 text-sm font-semibold hover:text-accent-strong">Reserve</Link>
          <Link href="/#story" className="hidden px-2 py-3 text-sm font-semibold hover:text-accent-strong md:block">Story</Link>
          <Link href="/#visit" className="hidden px-2 py-3 text-sm font-semibold hover:text-accent-strong md:block">Visit</Link>
          <CartButton />
        </nav>
      </div>
    </header>
  );
}
