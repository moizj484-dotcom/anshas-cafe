import "server-only";
import { z } from "zod";
import { db } from "./db";
import { menuItemCreate, menuItemUpdate } from "@/lib/schemas";

const categories = ["ESPRESSO_BAR", "POUR_OVER_COLD_BREW", "PASTRIES", "ALL_DAY_BRUNCH"] as const;
const dietary = z.enum(["VEGAN", "NUT_FREE", "DAIRY_FREE", "GLUTEN_FREE"]);
export const menuQuery = z.object({
  category: z.enum(categories).optional(),
  dietary: z.string().max(80).optional().transform((s) => (s ? s.split(",") : [])).pipe(z.array(dietary).max(4)),
});

export const listMenu = (q: z.infer<typeof menuQuery>) =>
  db.menuItem.findMany({
    where: { category: q.category, ...(q.dietary.length ? { dietary: { hasEvery: q.dietary } } : {}) },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

export const createMenuItem = (i: z.infer<typeof menuItemCreate>) => db.menuItem.create({ data: i });
export const updateMenuItem = (id: string, i: z.infer<typeof menuItemUpdate>) => db.menuItem.update({ where: { id }, data: i });
export const deleteMenuItem = (id: string) => db.menuItem.delete({ where: { id } }); // order history survives via nameSnapshot

import type { MenuItemDTO } from "@/lib/types";
/** Only fields safe and useful for the browser cross the server/client boundary. */
export const toDTO = (m: Awaited<ReturnType<typeof listMenu>>[number]): MenuItemDTO => ({
  id: m.id, slug: m.slug, name: m.name, description: m.description, tastingNotes: m.tastingNotes, origin: m.origin,
  category: m.category, priceCents: m.priceCents, dietary: m.dietary, allergens: m.allergens,
  customizable: m.customizable, soldOut: m.soldOut, featured: m.featured,
});
