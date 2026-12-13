import { NextResponse } from "next/server";
import { route, readJson, adminSession } from "@/server/http";
import { setOrderStatus } from "@/server/orders";
import { orderStatusUpdate } from "@/lib/schemas";

export const PATCH = route<{ id: string }>(async (req, { params }) => {
  await adminSession();
  const { status } = orderStatusUpdate.parse(await readJson(req));
  return NextResponse.json({ order: await setOrderStatus(params.id, status) });
});
