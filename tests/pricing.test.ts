import { describe, expect, it } from "vitest";
import { DEFAULT_OPTIONS, unitPriceCents } from "@/lib/pricing";
import { UPCHARGES } from "@/lib/config";
import { formatPKR } from "@/lib/money";

const BASE = 75_000; // Rs. 750 in paisas

describe("unitPriceCents", () => {
  it("returns the base price when the item has no options", () => expect(unitPriceCents(BASE)).toBe(BASE));
  it("adds nothing for the default options (whole milk, no shots)", () => expect(unitPriceCents(BASE, DEFAULT_OPTIONS)).toBe(BASE));
  it("adds the milk upcharge", () => expect(unitPriceCents(BASE, { ...DEFAULT_OPTIONS, milk: "OAT" })).toBe(BASE + UPCHARGES.milk.OAT));
  it("adds extra shots linearly", () => {
    for (const n of [1, 2, 3]) expect(unitPriceCents(BASE, { ...DEFAULT_OPTIONS, extraShots: n })).toBe(BASE + n * UPCHARGES.extraShotCents);
  });
  it("combines milk, shots and warm-up", () => {
    const o = { milk: "SOY", sweetness: "EXTRA", extraShots: 2, warmUp: true } as const;
    expect(unitPriceCents(BASE, o)).toBe(BASE + UPCHARGES.milk.SOY + 2 * UPCHARGES.extraShotCents + UPCHARGES.warmUpCents);
  });
  it("never produces fractional paisas", () => expect(Number.isInteger(unitPriceCents(BASE, { ...DEFAULT_OPTIONS, extraShots: 3, milk: "ALMOND" }))).toBe(true));
});

describe("formatPKR", () => {
  it("formats whole rupees without decimals", () => expect(formatPKR(75_000)).toBe("Rs. 750"));
  it("keeps paisas when present", () => expect(formatPKR(125_050)).toBe("Rs. 1,250.50"));
  it("formats zero", () => expect(formatPKR(0)).toBe("Rs. 0"));
});
