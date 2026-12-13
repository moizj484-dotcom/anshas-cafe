import { CAFE } from "@/lib/config";
import { CONTACT } from "@/content/site";
import { formatMinute } from "@/lib/hours";
import { SectionHead } from "./SectionHead";
import { buttonClass } from "./ui/Button";

export function VisitSection() {
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CONTACT.address)}`;
  const tel = `tel:${CONTACT.phone.replace(/\s/g, "")}`;
  return (
    <section id="visit" className="mx-auto max-w-[90rem] scroll-mt-16 border-t border-line px-gutter">
      <div className="border-x border-line">
        <div className="px-5 sm:px-8"><SectionHead index="04" label="Visit" /></div>
        <div className="grid lg:grid-cols-12">
          <div className="px-5 py-10 sm:px-8 lg:col-span-7 lg:py-16">
            <h2 className="text-h1 tracking-tight">Come by.</h2>
            <address className="mt-6 max-w-[30ch] font-display text-3xl not-italic leading-tight">{CONTACT.address}</address>
            <a href={maps} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "mt-8")}>Get directions<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
          <dl className="border-t border-line lg:col-span-5 lg:border-l lg:border-t-0 [&>div]:border-b [&>div]:border-line [&>div:last-child]:border-b-0">
            <div className="px-5 py-5 sm:px-8"><dt className="text-sm font-semibold">Hours</dt><dd>Every day, {formatMinute(CAFE.openMinute)} to {formatMinute(CAFE.closeMinute)}</dd></div>
            <div className="px-5 py-5 sm:px-8"><dt className="text-sm font-semibold">Phone</dt><dd><a href={tel} className="underline underline-offset-4 hover:text-accent-strong">{CONTACT.phone}</a></dd></div>
            <div className="px-5 py-5 sm:px-8"><dt className="text-sm font-semibold">Email</dt><dd><a href={`mailto:${CONTACT.email}`} className="underline underline-offset-4 hover:text-accent-strong">{CONTACT.email}</a></dd></div>
            <div className="px-5 py-5 sm:px-8"><dt className="text-sm font-semibold">Instagram</dt><dd><a href={`https://instagram.com/${CONTACT.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent-strong">{CONTACT.instagram}</a></dd></div>
          </dl>
        </div>
      </div>
    </section>
  );
}
