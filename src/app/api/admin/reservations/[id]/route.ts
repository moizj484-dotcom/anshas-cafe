import { NextResponse } from "next/server";
import { route, readJson, adminSession } from "@/server/http";
import { setReservationStatus } from "@/server/reservations";
import { reservationStatusUpdate } from "@/lib/schemas";

export const PATCH = route<{ id: string }>(async (req, { params }) => {
  await adminSession();
  const { status } = reservationStatusUpdate.parse(await readJson(req));
  return NextResponse.json({ reservation: await setReservationStatus(params.id, status) });
});
