import { NextResponse } from "next/server";
import { route, limit } from "@/server/http";
import { availabilityQuery } from "@/lib/schemas";
import { availability } from "@/server/reservations";

export const GET = route(async (req) => {
  limit(req, "avail", 60, 60_000);
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const q = availabilityQuery.parse(sp);
  return NextResponse.json({ slots: await availability(q.date, q.partySize, q.seating) });
});
