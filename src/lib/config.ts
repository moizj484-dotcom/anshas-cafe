// Single source of truth for business rules. Shared by client and server.
export const CAFE = {
  name: "Ansha's Cafe",
  timezone: "Asia/Karachi", // UTC+5, no DST
  utcOffset: "+05:00",
  openMinute: 8 * 60,   // 08:00
  closeMinute: 23 * 60, // 23:00
  slotStepMinutes: 30,
  reservationMinutes: 90,
  minPickupLeadMinutes: 15,
} as const;

// Work bar counts seats; the other areas count tables (one booking = one table).
export const CAPACITY = {
  INDOOR_WINDOW: { unit: "table", total: 8, maxParty: 6 },
  COURTYARD_PATIO: { unit: "table", total: 6, maxParty: 6 },
  QUIET_WORK_BAR: { unit: "seat", total: 4, maxParty: 4 },
} as const;

// Customization upcharges in paisas (Rs. 1 = 100 paisas). PLACEHOLDERS: owner must confirm.
export const UPCHARGES = {
  milk: { WHOLE: 0, OAT: 15000, ALMOND: 15000, SOY: 12000, LACTOSE_FREE: 10000 },
  extraShotCents: 20000,
  warmUpCents: 0,
} as const;
