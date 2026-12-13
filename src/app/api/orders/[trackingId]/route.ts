import { NextResponse } from "next/server";
import { route, limit } from "@/server/http";
import { trackOrder } from "@/server/orders";

export const GET = route<{ trackingId: string }>(async (req, { params }) => {
  limit(req, "track", 30, 60_000);
  return NextResponse.json({ order: await trackOrder(params.trackingId.toUpperCase()) });
});
