import { CAFE } from "./config";

/** Minutes since local midnight, plus YYYY-MM-DD, for an instant in the cafe's timezone. */
export function localParts(d: Date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: CAFE.timezone, hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
    }).formatToParts(d).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, minute: Number(p.hour) * 60 + Number(p.minute) };
}

export const isOpenAt = (d: Date) => {
  const { minute } = localParts(d);
  return minute >= CAFE.openMinute && minute < CAFE.closeMinute;
};

/** Convert a cafe-local date + "HH:MM" to a UTC instant (valid because PKT has no DST). */
export const fromLocal = (date: string, time: string) => new Date(`${date}T${time}:00${CAFE.utcOffset}`);

/** Reservation start must sit on the slot grid and finish by closing time. */
export function isValidReservationSlot(time: string): boolean {
  const [h, m] = time.split(":").map(Number);
  const min = h * 60 + m;
  return (
    min >= CAFE.openMinute &&
    min + CAFE.reservationMinutes <= CAFE.closeMinute &&
    (min - CAFE.openMinute) % CAFE.slotStepMinutes === 0
  );
}

export function reservationSlots(): string[] {
  const out: string[] = [];
  for (let m = CAFE.openMinute; m + CAFE.reservationMinutes <= CAFE.closeMinute; m += CAFE.slotStepMinutes)
    out.push(`${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
  return out;
}

export function formatMinute(m: number): string {
  const h = Math.floor(m / 60), mm = String(m % 60).padStart(2, "0");
  return `${h % 12 || 12}:${mm} ${h < 12 ? "AM" : "PM"}`;
}

/** Upcoming pickup times in 15-minute steps, only while the cafe is open. */
export function pickupSlots(now: Date, count = 16): Date[] {
  const step = 15 * 60_000;
  let t = Math.ceil((now.getTime() + (CAFE.minPickupLeadMinutes + 2) * 60_000) / step) * step;
  const out: Date[] = [], end = now.getTime() + 47 * 3_600_000;
  while (out.length < count && t < end) { const d = new Date(t); if (isOpenAt(d)) out.push(d); t += step; }
  return out;
}
