import { NextResponse } from "next/server";
import { route, limit, readJson } from "@/server/http";
import { reservationCreate } from "@/lib/schemas";
import { createReservation } from "@/server/reservations";

export const POST = route(async (req) => {
  limit(req, "reserve", 5, 10 * 60_000);
  const reservation = await createReservation(reservationCreate.parse(await readJson(req)));
  return NextResponse.json({ reservation }, { status: 201 });
});
