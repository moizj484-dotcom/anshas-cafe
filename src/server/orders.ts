import "server-only";
import { randomInt } from "node:crypto";
import { Prisma, type OrderStatus } from "@prisma/client";
import { db } from "./db";
import { HttpError } from "./auth";
import { CAFE } from "@/lib/config";
import { unitPriceCents } from "@/lib/pricing";
import { isOpenAt } from "@/lib/hours";
import { orderOptions, type OrderCreate } from "@/lib/schemas";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L
export const code = (prefix: string) =>
  `${prefix}-${Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

export async function createOrder(input: OrderCreate) {
  const pickupAt = new Date(input.pickupAt);
  const now = Date.now();
  if (pickupAt.getTime() < now + CAFE.minPickupLeadMinutes * 60_000)
    throw new HttpError(422, `Pickup must be at least ${CAFE.minPickupLeadMinutes} minutes from now`);
  if (pickupAt.getTime() > now + 48 * 3_600_000) throw new HttpError(422, "Pickup can be scheduled up to 48 hours ahead");
  if (!isOpenAt(pickupAt)) throw new HttpError(422, "Pickup time is outside opening hours");

  const menu = await db.menuItem.findMany({ where: { id: { in: [...new Set(input.items.map((i) => i.menuItemId))] } } });
  const byId = new Map(menu.map((m) => [m.id, m]));
  let totalCents = 0;

  // Prices come ONLY from the database; the client never supplies an amount.
  const lines = input.items.map((line) => {
    const m = byId.get(line.menuItemId);
    if (!m) throw new HttpError(422, "An item in your cart is no longer available");
    if (m.soldOut) throw new HttpError(409, `${m.name} is sold out`);
    if (line.options && !m.customizable) throw new HttpError(422, `${m.name} cannot be customized`);
    const options = m.customizable ? orderOptions.parse(line.options ?? {}) : undefined;
    const unit = unitPriceCents(m.priceCents, options);
    totalCents += unit * line.quantity;
    return { menuItemId: m.id, nameSnapshot: m.name, unitPriceCents: unit, quantity: line.quantity, options };
  });

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      return await db.order.create({
        data: { trackingId: code("AC"), customerName: input.customerName, phone: input.phone, pickupAt,
          notes: input.notes || null, totalCents, items: { create: lines } },
        select: { trackingId: true, status: true, totalCents: true, pickupAt: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue; // tracking-id collision
      throw e;
    }
  }
  throw new HttpError(500, "Could not create order");
}

/** Public tracking: no name/phone/notes are ever returned. */
export async function trackOrder(trackingId: string) {
  if (!/^AC-[A-Z2-9]{6}$/.test(trackingId)) throw new HttpError(404, "Order not found");
  const o = await db.order.findUnique({
    where: { trackingId },
    select: { trackingId: true, status: true, pickupAt: true, totalCents: true, items: { select: { nameSnapshot: true, quantity: true } } },
  });
  if (!o) throw new HttpError(404, "Order not found");
  return o;
}

const NEXT: Record<OrderStatus, OrderStatus[]> = { PENDING: ["PREPARING", "CANCELLED"], PREPARING: ["READY", "CANCELLED"], READY: ["COLLECTED"], COLLECTED: [], CANCELLED: [] };

export const listOrders = (active = true) =>
  db.order.findMany({
    where: active ? { status: { in: ["PENDING", "PREPARING", "READY"] } } : undefined,
    orderBy: { pickupAt: "asc" }, take: 100, include: { items: true },
  });

export async function setOrderStatus(id: string, next: OrderStatus) {
  const o = await db.order.findUniqueOrThrow({ where: { id }, select: { status: true } });
  if (!NEXT[o.status].includes(next)) throw new HttpError(409, `Cannot move order from ${o.status} to ${next}`);
  // Conditional update guards against two staff changing the same order at once.
  const { count } = await db.order.updateMany({ where: { id, status: o.status }, data: { status: next } });
  if (!count) throw new HttpError(409, "Order was updated by someone else. Refresh and retry.");
  return db.order.findUniqueOrThrow({ where: { id }, include: { items: true } });
}
