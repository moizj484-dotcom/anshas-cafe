import type { Metadata } from "next";
import { listMenu, toDTO, menuQuery } from "@/server/menu";
import { MenuExplorer } from "@/components/menu/MenuExplorer";
import { SectionHead } from "@/components/SectionHead";

export const metadata: Metadata = { title: "Menu", description: "Espresso, pour-over, pastries and all-day brunch. Order ahead for pickup." };
export const dynamic = "force-dynamic";

export default async function MenuPage() {
  const items = (await listMenu(menuQuery.parse({}))).map(toDTO);
  return (
    <div className="mx-auto max-w-[90rem] px-gutter">
      <SectionHead index="01" label="Menu" title="Order ahead, pick up when it's ready." />
      <div className="pb-16">
        {items.length === 0 ? <p className="py-10 text-lg">The menu is being set up. Please check back soon.</p> : <MenuExplorer items={items} />}
      </div>
    </div>
  );
}
