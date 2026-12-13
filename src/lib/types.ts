import type { CategoryKey, DietaryKey } from "./labels";
export type MenuItemDTO = {
  id: string; slug: string; name: string; description: string; tastingNotes: string | null; origin: string | null;
  category: CategoryKey; priceCents: number; dietary: DietaryKey[]; allergens: string[];
  customizable: boolean; soldOut: boolean; featured: boolean;
};
