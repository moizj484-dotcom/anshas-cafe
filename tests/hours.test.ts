import { describe, expect, it } from "vitest";
import { fromLocal, isOpenAt, isValidReservationSlot, pickupSlots, reservationSlots } from "@/lib/hours";

// Asia/Karachi is UTC+5 with no DST: 08:00 PKT = 03:00Z, 23:00 PKT = 18:00Z.
describe("opening hours (Asia/Karachi)", () => {
  it("is closed one minute before 08:00", () => expect(isOpenAt(new Date("2026-01-01T02:59:00Z"))).toBe(false));
  it("opens at 08:00", () => expect(isOpenAt(new Date("2026-01-01T03:00:00Z"))).toBe(true));
  it("is still open at 22:59", () => expect(isOpenAt(new Date("2026-01-01T17:59:00Z"))).toBe(true));
  it("is closed at 23:00", () => expect(isOpenAt(new Date("2026-01-01T18:00:00Z"))).toBe(false));
  it("converts local date+time to the right UTC instant", () => expect(fromLocal("2026-03-10", "12:00").toISOString()).toBe("2026-03-10T07:00:00.000Z"));
});

describe("reservation slots", () => {
  it("offers 28 half-hour starts from 08:00 to 21:30", () => {
    const s = reservationSlots();
    expect(s).toHaveLength(28);
    expect([s[0], s[27]]).toEqual(["08:00", "21:30"]);
  });
  it("accepts on-grid slots that finish by closing", () => { expect(isValidReservationSlot("08:00")).toBe(true); expect(isValidReservationSlot("21:30")).toBe(true); });
  it.each(["07:30", "08:10", "22:00", "23:00"])("rejects %s", (t) => expect(isValidReservationSlot(t)).toBe(false));
});

describe("pickupSlots", () => {
  it("steps in 15-minute increments while open", () => {
    const s = pickupSlots(new Date("2026-01-01T07:00:00Z"), 4);
    expect(s).toHaveLength(4);
    expect(s[1].getTime() - s[0].getTime()).toBe(15 * 60_000);
    expect(s.every(isOpenAt)).toBe(true);
  });
  it("rolls over to the next morning when the cafe is about to close", () => {
    expect(pickupSlots(new Date("2026-01-01T17:50:00Z"), 1)[0].toISOString()).toBe("2026-01-02T03:00:00.000Z"); // 22:50 PKT now
  });
});
