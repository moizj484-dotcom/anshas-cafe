import "server-only";
import { Prisma, type ReservationStatus, type Seating } from "@prisma/client";
import { db } from "./db";
import { HttpError } from "./auth";
import { code } from "./orders";
import { CAFE, CAPACITY } from "@/lib/config";
import { fromLocal, localParts, reservationSlots } from "@/lib/hours";
import type { ReservationCreate } from "@/lib/schemas";

const SPAN = CAFE.reservationMinutes * 60_000;
type Row = { startsAt: Date; partySize: number };
const unitsFor = (s: Seating, party: number) => (CAPACITY[s].unit === "seat" ? party : 1);

/** Peak concurrent usage during [start, start+SPAN). Checking every start point avoids over-rejecting
 *  bookings that merely touch the window at opposite ends. */
function peak(rows: Row[], start: Date, seating: Seating) {
  const t0 = start.getTime();
  const points = [t0, ...rows.map((r) => r.startsAt.getTime()).filter((t) => t > t0 && t < t0 + SPAN)];
  return Math.max(...points.map((t) =>
    rows.filter((r) => r.startsAt.getTime() <= t && t < r.startsAt.getTime() + SPAN)
      .reduce((n, r) => n + unitsFor(seating, r.partySize), 0)));
}

const overlapping = (tx: Prisma.TransactionClient | typeof db, seating: Seating, from: Date, to: Date) =>
  tx.reservation.findMany({
    where: { seating, status: { not: "CANCELLED" }, startsAt: { gt: new Date(from.getTime() - SPAN), lt: to } },
    select: { startsAt: true, partySize: true },
  });

export async function availability(date: string, partySize: number, seating: Seating) {
  const dayStart = fromLocal(date, "00:00");
  if (Number.isNaN(dayStart.getTime())) throw new HttpError(422, "Invalid date");
  const rows = await overlapping(db, seating, dayStart, new Date(dayStart.getTime() + 86_400_000));
  const need = unitsFor(seating, partySize);
  return reservationSlots().map((time) => {
    const start = fromLocal(date, time);
    const remaining = CAPACITY[seating].total - peak(rows, start, seating);
    return { time, available: start.getTime() > Date.now() + 30 * 60_000 && remaining >= need, remaining: Math.max(0, remaining) };
  });
}

export async function createReservation(input: ReservationCreate) {
  const start = fromLocal(input.date, input.time);
  if (Number.isNaN(start.getTime()) || localParts(start).date !== input.date) throw new HttpError(422, "Invalid date");
  if (start.getTime() < Date.now() + 30 * 60_000) throw new HttpError(422, "Please choose a time at least 30 minutes from now");
  if (start.getTime() > Date.now() + 60 * 86_400_000) throw new HttpError(422, "Bookings open up to 60 days ahead");
  const need = unitsFor(input.seating, input.partySize);

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      // Serializable: two simultaneous requests for the last table cannot both succeed.
      return await db.$transaction(async (tx) => {
        const rows = await overlapping(tx, input.seating, start, new Date(start.getTime() + SPAN));
        if (peak(rows, start, input.seating) + need > CAPACITY[input.seating].total)
          throw new HttpError(409, "That time was just taken. Please pick another slot.");
        return tx.reservation.create({
          data: { reference: code("RSV"), startsAt: start, partySize: input.partySize, seating: input.seating,
            name: input.name, email: input.email, phone: input.phone, requests: input.requests || null },
          select: { reference: true, startsAt: true, partySize: true, seating: true, status: true },
        });
      }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
    } catch (e) {
      const retryable = e instanceof Prisma.PrismaClientKnownRequestError && (e.code === "P2034" || e.code === "P2002");
      if (!retryable) throw e;
    }
  }
  throw new HttpError(503, "We're busy. Please try again.");
}

const NEXT: Record<ReservationStatus, ReservationStatus[]> = { CONFIRMED: ["SEATED", "CANCELLED"], SEATED: ["CANCELLED"], CANCELLED: [] };

export const listReservations = (date: string) => {
  const from = fromLocal(date, "00:00");
  if (Number.isNaN(from.getTime())) throw new HttpError(422, "Invalid date");
  return db.reservation.findMany({ where: { startsAt: { gte: from, lt: new Date(from.getTime() + 86_400_000) } }, orderBy: { startsAt: "asc" } });
};

export async function setReservationStatus(id: string, next: ReservationStatus) {
  const r = await db.reservation.findUniqueOrThrow({ where: { id }, select: { status: true } });
  if (!NEXT[r.status].includes(next)) throw new HttpError(409, `Cannot move reservation from ${r.status} to ${next}`);
  const { count } = await db.reservation.updateMany({ where: { id, status: r.status }, data: { status: next } });
  if (!count) throw new HttpError(409, "Reservation was updated by someone else. Refresh and retry.");
  return db.reservation.findUniqueOrThrow({ where: { id } });
}
