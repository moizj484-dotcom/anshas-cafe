import { PrismaClient, Category, Dietary } from "@prisma/client";
import { hash } from "@node-rs/argon2";

const db = new PrismaClient();
type Seed = { slug: string; name: string; description: string; tastingNotes?: string; origin?: string;
  category: Category; rupees: number; dietary: Dietary[]; allergens: string[]; customizable: boolean; featured?: boolean };

// DRAFT DATA: prices, origins, tasting notes and allergens are placeholders the owner must confirm before launch.
const MENU: Seed[] = [
  // ESPRESSO BAR
  { slug: "cardamom-rose-cortado", name: "Cardamom Rose Cortado", category: "ESPRESSO_BAR", rupees: 750, customizable: true, featured: true,
    description: "Double ristretto cut with steamed milk, house cardamom syrup and a rose-water mist.",
    tastingNotes: "Floral, warm spice, milk chocolate", dietary: ["NUT_FREE"], allergens: ["Milk"] },
  { slug: "burnt-honey-flat-white", name: "Burnt Honey Flat White", category: "ESPRESSO_BAR", rupees: 800, customizable: true, featured: true,
    description: "Velvety flat white sweetened with caramelized honey.",
    tastingNotes: "Toasted honey, hazelnut, cocoa", dietary: ["NUT_FREE"], allergens: ["Milk"] },
  { slug: "house-espresso", name: "House Espresso", category: "ESPRESSO_BAR", rupees: 550, customizable: false,
    description: "Our signature blend, pulled short and syrupy.", origin: "House blend (origin to confirm)",
    tastingNotes: "Dark chocolate, caramel, roasted almond", dietary: ["VEGAN", "NUT_FREE", "DAIRY_FREE", "GLUTEN_FREE"], allergens: [] },
  // POUR-OVER & COLD BREW
  { slug: "v60-pour-over", name: "V60 Pour-Over", category: "POUR_OVER_COLD_BREW", rupees: 700, customizable: false,
    description: "Hand-brewed single origin, changing with the roaster's table.", origin: "Rotating single origin (to confirm)",
    tastingNotes: "Stone fruit, jasmine, black tea", dietary: ["VEGAN", "NUT_FREE", "DAIRY_FREE", "GLUTEN_FREE"], allergens: [] },
  { slug: "orange-zest-cold-brew-tonic", name: "Orange Zest Cold Brew Tonic", category: "POUR_OVER_COLD_BREW", rupees: 750, customizable: false, featured: true,
    description: "Slow cold brew poured over tonic and ice with fresh orange zest.",
    tastingNotes: "Bright citrus, cocoa nib, dry finish", dietary: ["VEGAN", "NUT_FREE", "DAIRY_FREE", "GLUTEN_FREE"], allergens: [] },
  // ARTISANAL PASTRIES
  { slug: "brown-butter-pistachio-croissant", name: "Brown Butter Pistachio Croissant", category: "PASTRIES", rupees: 650, customizable: false, featured: true,
    description: "Laminated croissant filled with brown butter pistachio frangipane.",
    dietary: [], allergens: ["Gluten", "Milk", "Eggs", "Tree nuts"] },
  { slug: "cardamom-knot", name: "Cardamom Knot", category: "PASTRIES", rupees: 500, customizable: false,
    description: "Enriched dough twisted with cardamom sugar and baked until deeply golden.",
    dietary: ["NUT_FREE"], allergens: ["Gluten", "Milk", "Eggs"] },
  { slug: "olive-oil-citrus-loaf", name: "Olive Oil Citrus Loaf", category: "PASTRIES", rupees: 550, customizable: false,
    description: "Moist olive oil loaf with lemon-orange glaze, made without dairy or eggs.",
    dietary: ["VEGAN", "NUT_FREE", "DAIRY_FREE"], allergens: ["Gluten"] },
  // ALL-DAY BRUNCH
  { slug: "shakshuka-tartine", name: "Shakshuka Tartine", category: "ALL_DAY_BRUNCH", rupees: 1250, customizable: false, featured: true,
    description: "Spiced tomato and pepper stew, poached egg, labneh, on grilled sourdough.",
    dietary: ["NUT_FREE"], allergens: ["Gluten", "Eggs", "Milk"] },
  { slug: "avocado-zaatar-toast", name: "Avocado Za'atar Toast", category: "ALL_DAY_BRUNCH", rupees: 1100, customizable: false,
    description: "Smashed avocado, za'atar, lemon and chili oil on toasted sourdough.",
    dietary: ["VEGAN", "NUT_FREE", "DAIRY_FREE"], allergens: ["Gluten", "Sesame"] },
];

async function main() {
  for (const [i, m] of MENU.entries()) {
    const { rupees, ...rest } = m;
    const data = { ...rest, priceCents: rupees * 100, featured: m.featured ?? false, sortOrder: i };
    // Upsert on slug: re-running never duplicates. `update: {}` keeps admin edits (price, sold-out) intact.
    await db.menuItem.upsert({ where: { slug: m.slug }, create: data, update: {} });
  }
  const email = process.env.SEED_ADMIN_EMAIL?.toLowerCase();
  const pw = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !pw || pw.length < 12) throw new Error("Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD (>= 12 chars)");
  await db.adminUser.upsert({
    where: { email }, update: {}, // never overwrite an existing admin's password
    create: { email, role: "ADMIN", passwordHash: await hash(pw, { memoryCost: 19456, timeCost: 2, parallelism: 1 }) },
  });
  console.log("Seed complete.");
}
main().finally(() => db.$disconnect());
