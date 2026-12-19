import { z } from "zod";
import { CAPACITY } from "./config";
import { isValidReservationSlot } from "./hours";

// Strip control chars, collapse whitespace. Output encoding is handled by React; SQL by Prisma parameters.
const clean = (max: number) =>
  z.string().transform((s) => s.replace(/[\u0000-\u001F\u007F]/g, " ").replace(/\s+/g, " ").trim()).pipe(z.string().max(max));
const text = (min: number, max: number) => clean(max).pipe(z.string().min(min));
const phone = z.string().trim().regex(/^\+?[0-9][0-9\s-]{6,18}$/, "Enter a valid phone number");

export const orderOptions = z.object({
  milk: z.enum(["WHOLE", "OAT", "ALMOND", "SOY", "LACTOSE_FREE"]).default("WHOLE"),
  sweetness: z.enum(["NONE", "LOW", "REGULAR", "EXTRA"]).default("REGULAR"),
  extraShots: z.number().int().min(0).max(3).default(0),
  warmUp: z.boolean().default(false),
}).strict();

export const orderCreate = z.object({
  customerName: text(2, 80),
  phone,
  pickupAt: z.string().datetime({ offset: true }),
  notes: clean(300).optional(),
  items: z.array(z.object({
    menuItemId: z.string().min(1).max(40),
    quantity: z.number().int().min(1).max(20),
    options: orderOptions.optional(),
  }).strict()).min(1).max(30),
}).strict(); // note: no price field exists; totals are computed on the server

const seatingSchema = z.enum(["INDOOR_WINDOW", "COURTYARD_PATIO", "QUIET_WORK_BAR"]);

export const reservationCreate = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/).refine(isValidReservationSlot, "Pick an available time slot"),
  partySize: z.number().int().min(1).max(6),
  seating: seatingSchema,
  name: text(2, 80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone,
  requests: clean(300).optional(),
}).strict().refine((v) => v.partySize <= CAPACITY[v.seating].maxParty, {
  path: ["partySize"], message: "Party is too large for this seating area",
});

export const availabilityQuery = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  partySize: z.coerce.number().int().min(1).max(6),
  seating: seatingSchema,
});

const menuBase = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(60),
  name: text(2, 80),
  description: text(2, 400),
  tastingNotes: clean(240).optional(),
  origin: clean(120).optional(),
  category: z.enum(["ESPRESSO_BAR", "POUR_OVER_COLD_BREW", "PASTRIES", "ALL_DAY_BRUNCH"]),
  priceCents: z.number().int().min(0).max(10_000_000), // paisas
  dietary: z.array(z.enum(["VEGAN", "NUT_FREE", "DAIRY_FREE", "GLUTEN_FREE"])).max(4),
  allergens: z.array(text(1, 30)).max(10),
  customizable: z.boolean(),
  soldOut: z.boolean(),
  featured: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
}).strict();
export const menuItemCreate = menuBase;
export const menuItemUpdate = menuBase.partial();

export const orderStatusUpdate = z.object({ status: z.enum(["PENDING", "PREPARING", "READY", "COLLECTED", "CANCELLED"]) }).strict();
export const reservationStatusUpdate = z.object({ status: z.enum(["CONFIRMED", "SEATED", "CANCELLED"]) }).strict();
export const loginInput = z.object({ email: z.string().trim().toLowerCase().email().max(120), password: z.string().min(1).max(200) }).strict();

export type OrderCreate = z.infer<typeof orderCreate>;
export type ReservationCreate = z.infer<typeof reservationCreate>;
export type OrderOptions = z.infer<typeof orderOptions>;
