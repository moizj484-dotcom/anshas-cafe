import Link from "next/link";
import { listMenu, toDTO } from "@/server/menu";
import { SITE, testimonials } from "@/content/site";
import { CAFE, CAPACITY } from "@/lib/config";
import { formatPKR } from "@/lib/money";
import { CATEGORY_LABEL, SEATING_LABEL, type SeatingKey } from "@/lib/labels";
import { VisitSection } from "@/components/VisitSection";
import { OpenStatus } from "@/components/OpenStatus";
import { RevealLines } from "@/components/RevealLines";
import { SectionHead } from "@/components/SectionHead";
import { Magnetic } from "@/components/ui/Magnetic";
import { ButtonLink } from "@/components/ui/Button";

export const dynamic = "force-dynamic"; // menu is read from the database on each request

export default async function Home() {
  const items = (await listMenu({ dietary: [] })).map(toDTO);
  const featured = items.filter((i) => i.featured && !i.soldOut).slice(0, 5);
  const hoursOpen = (CAFE.closeMinute - CAFE.openMinute) / 60;

  return (
    <>
      <section className="mx-auto max-w-[90rem] px-gutter">
        <div className="grid border-x border-line lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-12 px-5 py-12 sm:px-8 lg:col-span-7 lg:py-20">
            <OpenStatus />
            <div>
              <RevealLines lines={SITE.headline} className="text-hero tracking-tighter" />
              <p className="mt-8 max-w-[44ch] text-lg leading-relaxed">{SITE.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Magnetic><ButtonLink href="/menu">Order for pickup</ButtonLink></Magnetic>
                <ButtonLink href="/#story" variant="ghost">Our story</ButtonLink>
              </div>
            </div>
          </div>
          <aside aria-label="Now pouring" className="border-t border-line lg:col-span-5 lg:border-l lg:border-t-0">
            <p className="border-b border-line px-5 py-4 text-sm font-semibold sm:px-8">Today&rsquo;s signatures</p>
            {featured.length === 0 ? (
              <p className="p-8">The menu is being set up. Check back soon.</p>
            ) : (
              <ol className="divide-y divide-line">
                {featured.map((i) => (
                  <li key={i.id}>
                    <Link href={`/menu#${i.slug}`} className="flex items-baseline justify-between gap-4 px-5 py-5 transition-colors hover:bg-accent-strong hover:text-white sm:px-8">
                      <span className="font-display text-2xl leading-tight tracking-tight">{i.name}</span>
                      <span className="shrink-0 tabular-nums">{formatPKR(i.priceCents)}</span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-[90rem] border-t border-line px-gutter" aria-labelledby="sig">
        <div className="border-x border-line px-5 sm:px-8">
          <SectionHead index="01" label="Menu" />
          <h2 id="sig" className="py-8 text-h1 tracking-tight">Signature pours and bakes</h2>
        </div>
        {featured.length > 0 && (
          <ul className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-4 [&>li]:border-b [&>li]:border-r [&>li]:border-line">
            {featured.map((i, n) => (
              <li key={i.id} className={n === 0 ? "sm:col-span-2 lg:row-span-2" : ""}>
                <Link href={`/menu#${i.slug}`} className={`group flex h-full min-h-56 flex-col justify-between p-5 transition-colors ${n === 0 ? "bg-accent-strong text-white" : "bg-surface hover:bg-canvas"}`}>
                  <span className="flex justify-between gap-3 text-sm"><span>{CATEGORY_LABEL[i.category]}</span><span className="tabular-nums">{formatPKR(i.priceCents)}</span></span>
                  <span>
                    <span className={`block font-display leading-none tracking-tight ${n === 0 ? "text-h1" : "text-3xl"}`}>{i.name}</span>
                    {i.tastingNotes && <span className="mt-3 block text-sm opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-visible:opacity-100">{i.tastingNotes}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="border-x border-b border-line px-5 py-6 sm:px-8"><ButtonLink href="/menu" variant="ghost">See the full menu</ButtonLink></div>
      </section>

      <section id="story" className="mx-auto max-w-[90rem] scroll-mt-16 border-t border-line px-gutter">
        <div className="border-x border-line">
          <div className="px-5 sm:px-8"><SectionHead index="02" label="Story" /></div>
          <div className="grid lg:grid-cols-12">
            <div className="px-5 py-10 sm:px-8 lg:col-span-7 lg:py-16">
              <h2 className="font-display text-h2 leading-tight tracking-tight">The craft and the roastery</h2>
              <p className="mt-6 max-w-[52ch] font-display text-2xl leading-snug">{SITE.story}</p>
              <ul className="mt-10 grid gap-6 sm:grid-cols-3">
                {SITE.principles.map((p) => (<li key={p.title}><h3 className="text-lg font-semibold">{p.title}</h3><p className="mt-1 text-[15px] leading-relaxed">{p.body}</p></li>))}
              </ul>
            </div>
            <dl className="grid border-t border-line lg:col-span-5 lg:border-l lg:border-t-0 [&>div]:border-b [&>div]:border-line [&>div:last-child]:border-b-0">
              {[[`${hoursOpen}`, "hours open every day"], [`${Object.keys(CAPACITY).length}`, "seating areas"], [`${items.length}`, "items on the menu"]].map(([v, l]) => (
                <div key={l} className="flex items-baseline gap-4 px-5 py-8 sm:px-8"><dt className="order-2 text-sm">{l}</dt><dd className="font-display text-6xl tracking-tighter">{v}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section className="mx-auto max-w-[90rem] border-t border-line px-gutter" aria-label="Guests and press">
          <ul className="grid border-x border-line md:grid-cols-3 [&>li]:border-b [&>li]:border-line md:[&>li]:border-r">
            {testimonials.map((t) => (
              <li key={t.author}><figure className="p-6"><blockquote className="font-display text-2xl leading-snug">{t.quote}</blockquote><figcaption className="mt-4 text-sm font-semibold">{t.author}{t.source ? `, ${t.source}` : ""}</figcaption></figure></li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-[90rem] border-t border-line px-gutter" aria-labelledby="res">
        <div className="border-x border-line">
          <div className="px-5 sm:px-8"><SectionHead index="03" label="Reserve" /></div>
          <div className="grid lg:grid-cols-12">
            <div className="px-5 py-10 sm:px-8 lg:col-span-7 lg:py-16">
              <h2 id="res" className="text-h1 tracking-tight">Save a table.</h2>
              <p className="mt-6 max-w-[44ch] text-lg leading-relaxed">Pick a date, a time and where you&rsquo;d like to sit. You&rsquo;ll see what&rsquo;s free before you book.</p>
              <div className="mt-8"><Magnetic><ButtonLink href="/reserve">Reserve a table</ButtonLink></Magnetic></div>
            </div>
            <ul className="border-t border-line lg:col-span-5 lg:border-l lg:border-t-0 [&>li]:border-b [&>li]:border-line [&>li:last-child]:border-b-0">
              {(Object.keys(CAPACITY) as SeatingKey[]).map((k) => (
                <li key={k} className="flex items-baseline justify-between gap-4 px-5 py-6 sm:px-8">
                  <span className="font-display text-2xl tracking-tight">{SEATING_LABEL[k]}</span>
                  <span className="text-sm">{CAPACITY[k].unit === "seat" ? `${CAPACITY[k].total} seats` : `${CAPACITY[k].total} tables`}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <VisitSection />
    </>
  );
}
