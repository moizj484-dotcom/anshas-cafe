import { describe, expect, it } from "vitest";
import { orderCreate, reservationCreate } from "@/lib/schemas";

const order = { customerName: "Sara", phone: "+92 300 1234567", pickupAt: "2026-06-01T10:00:00Z", items: [{ menuItemId: "abc", quantity: 1 }] };
const booking = { date: "2026-06-01", time: "12:00", partySize: 2, seating: "INDOOR_WINDOW", name: "Sara Khan", email: "SARA@Example.com", phone: "0300 1234567" };

describe("orderCreate", () => {
  it("accepts a valid order", () => expect(orderCreate.safeParse(order).success).toBe(true));
  it("rejects client-supplied prices (strict item schema)", () => {
    expect(orderCreate.safeParse({ ...order, items: [{ menuItemId: "abc", quantity: 1, priceCents: 1 }] }).success).toBe(false);
    expect(orderCreate.safeParse({ ...order, totalCents: 1 }).success).toBe(false);
  });
  it.each([0, 21, 1.5])("rejects quantity %s", (q) => expect(orderCreate.safeParse({ ...order, items: [{ menuItemId: "abc", quantity: q }] }).success).toBe(false));
  it("rejects an empty cart", () => expect(orderCreate.safeParse({ ...order, items: [] }).success).toBe(false));
  it("strips control characters and collapses whitespace in names", () => {
    const r = orderCreate.parse({ ...order, customerName: "  Sara\u0000   \n Khan " });
    expect(r.customerName).toBe("Sara Khan");
  });
  it("rejects invalid phone numbers", () => expect(orderCreate.safeParse({ ...order, phone: "<script>" }).success).toBe(false));
});

describe("reservationCreate", () => {
  it("accepts a valid booking and lowercases the email", () => {
    const r = reservationCreate.parse(booking);
    expect(r.email).toBe("sara@example.com");
  });
  it("rejects off-grid and too-late slots", () => {
    expect(reservationCreate.safeParse({ ...booking, time: "12:10" }).success).toBe(false);
    expect(reservationCreate.safeParse({ ...booking, time: "22:00" }).success).toBe(false);
  });
  it("limits the work bar to 4 guests but tables to 6", () => {
    expect(reservationCreate.safeParse({ ...booking, seating: "QUIET_WORK_BAR", partySize: 5 }).success).toBe(false);
    expect(reservationCreate.safeParse({ ...booking, seating: "COURTYARD_PATIO", partySize: 6 }).success).toBe(true);
  });
});
