// Integration tests: need a REAL, migrated Postgres. Set TEST_DATABASE_URL to a throwaway database
// (never production). Without it the whole suite is skipped.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { localParts } from "@/lib/hours";

const URL = process.env.TEST_DATABASE_URL;
if (URL) process.env.DATABASE_URL = URL;
const EMAIL = "vitest@example.test";

describe.skipIf(!URL)("reservations (real database)", () => {
  let svc: typeof import("@/server/reservations");
  let db: typeof import("@/server/db").db;
  let date: string;

  const book = (over: Partial<Parameters<typeof svc.createReservation>[0]> = {}) =>
    svc.createReservation({ date, time: "12:00", partySize: 2, seating: "QUIET_WORK_BAR", name: "Vitest Guest", email: EMAIL, phone: "+92 300 0000000", ...over });
  const clean = () => db.reservation.deleteMany({ where: { email: EMAIL } });

  beforeAll(async () => {
    svc = await import("@/server/reservations");
    db = (await import("@/server/db")).db;
    date = localParts(new Date(Date.now() + 20 * 86_400_000)).date;
  });
  beforeEach(async () => { await clean(); });
  afterAll(async () => { await clean(); await db.$disconnect(); });

  it("books a free slot and returns a reference code", async () => {
    expect((await book()).reference).toMatch(/^RSV-[A-Z2-9]{6}$/);
  });

  it("counts the work bar in seats: 4 seats fit two parties of 2, not a third", async () => {
    await book(); await book();
    await expect(book()).rejects.toMatchObject({ status: 409 });
  });

  it("counts indoor/patio in tables: 8 tables, party size does not matter, the 9th booking is refused", async () => {
    for (let i = 0; i < 8; i++) await book({ seating: "INDOOR_WINDOW", partySize: (i % 6) + 1 });
    await expect(book({ seating: "INDOOR_WINDOW", partySize: 1 })).rejects.toMatchObject({ status: 409 });
  });

  it("allows a booking that starts exactly when the previous one ends, but not one that overlaps", async () => {
    await book(); await book(); // work bar full 12:00 to 13:30
    await expect(book({ time: "13:00" })).rejects.toMatchObject({ status: 409 });
    await expect(book({ time: "13:30" })).resolves.toHaveProperty("reference");
  });

  it("frees capacity when a reservation is cancelled", async () => {
    await book(); const second = await book();
    await db.reservation.update({ where: { reference: second.reference }, data: { status: "CANCELLED" } });
    await expect(book()).resolves.toHaveProperty("reference");
  });

  it("availability reflects existing bookings", async () => {
    await book(); await book(); // work bar full at 12:00
    const slots = Object.fromEntries((await svc.availability(date, 2, "QUIET_WORK_BAR")).map((s) => [s.time, s]));
    expect(slots["12:00"].available).toBe(false);
    expect(slots["12:00"].remaining).toBe(0);
    expect(slots["11:00"].available).toBe(false); // 11:00 to 12:30 overlaps
    expect(slots["10:30"].available).toBe(true);  // ends exactly at 12:00
    expect(slots["13:30"].available).toBe(true);
  });

  it("never overbooks under concurrent requests (the serializable-transaction guarantee)", async () => {
    const results = await Promise.allSettled(Array.from({ length: 8 }, () => book()));
    const ok = results.filter((r) => r.status === "fulfilled").length;
    const seats = (await db.reservation.findMany({ where: { email: EMAIL, status: { not: "CANCELLED" } } })).reduce((n, r) => n + r.partySize, 0);
    expect(seats).toBeLessThanOrEqual(4);       // the invariant that must never break
    expect(ok).toBeGreaterThanOrEqual(1);       // and the system still makes progress
    expect(ok).toBeLessThanOrEqual(2);
    for (const r of results) if (r.status === "rejected") expect([409, 503]).toContain((r.reason as { status?: number }).status);
  });
});
