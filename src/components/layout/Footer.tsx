import Link from "next/link";
import { CAFE } from "@/lib/config";
import { CONTACT } from "@/content/site";
import { formatMinute } from "@/lib/hours";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-[90rem] gap-6 px-gutter py-10 text-sm sm:grid-cols-3">
        <div><p className="font-display text-xl font-semibold tracking-tight">Ansha&rsquo;s Cafe</p><p className="mt-2">Open daily, {formatMinute(CAFE.openMinute)} to {formatMinute(CAFE.closeMinute)}</p></div>
        <address className="not-italic leading-relaxed"><a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="underline underline-offset-4">{CONTACT.phone}</a><br /><a href={`mailto:${CONTACT.email}`} className="underline underline-offset-4">{CONTACT.email}</a></address>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1 font-semibold"><Link href="/menu" className="py-2 hover:text-accent-strong">Menu</Link><Link href="/reserve" className="py-2 hover:text-accent-strong">Reserve</Link><Link href="/#visit" className="py-2 hover:text-accent-strong">Visit</Link></nav>
      </div>
    </footer>
  );
}
