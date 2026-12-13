import { NextResponse } from "next/server";
import { route, adminSession } from "@/server/http";
import { listOrders } from "@/server/orders";

export const GET = route(async (req) => {
  await adminSession();
  const all = new URL(req.url).searchParams.get("all") === "1";
  return NextResponse.json({ orders: await listOrders(!all) });
});
