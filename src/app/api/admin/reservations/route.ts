import { NextResponse } from "next/server";
import { z } from "zod";
import { route, adminSession } from "@/server/http";
import { listReservations } from "@/server/reservations";
import { localParts } from "@/lib/hours";

const dateParam = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const GET = route(async (req) => {
  await adminSession();
  const date = dateParam.default(localParts(new Date()).date).parse(new URL(req.url).searchParams.get("date") ?? undefined);
  return NextResponse.json({ reservations: await listReservations(date) });
});
