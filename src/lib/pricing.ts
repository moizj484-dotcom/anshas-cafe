import { UPCHARGES } from "./config";
import type { OrderOptions } from "./schemas";

export const DEFAULT_OPTIONS: OrderOptions = { milk: "WHOLE", sweetness: "REGULAR", extraShots: 0, warmUp: false };

/** Used for the on-screen estimate AND by the server, so both always agree. Amounts are paisas. */
export const unitPriceCents = (baseCents: number, o?: OrderOptions) =>
  o ? baseCents + UPCHARGES.milk[o.milk] + o.extraShots * UPCHARGES.extraShotCents + (o.warmUp ? UPCHARGES.warmUpCents : 0) : baseCents;
