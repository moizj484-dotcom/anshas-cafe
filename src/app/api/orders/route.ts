import { NextResponse } from "next/server";
import { route, limit, readJson } from "@/server/http";
import { orderCreate } from "@/lib/schemas";
import { createOrder } from "@/server/orders";

export const POST = route(async (req) => {
  limit(req, "order", 5, 10 * 60_000);
  const order = await createOrder(orderCreate.parse(await readJson(req)));
  return NextResponse.json({ order }, { status: 201 });
});
