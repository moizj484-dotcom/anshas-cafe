import { NextResponse } from "next/server";
import { route, readJson, adminSession } from "@/server/http";
import { updateMenuItem, deleteMenuItem } from "@/server/menu";
import { menuItemUpdate } from "@/lib/schemas";
import { HttpError } from "@/server/auth";

export const PATCH = route<{ id: string }>(async (req, { params }) => {
  await adminSession();
  const data = menuItemUpdate.parse(await readJson(req));
  if (!Object.keys(data).length) throw new HttpError(400, "No changes provided");
  return NextResponse.json({ item: await updateMenuItem(params.id, data) }); // covers price + Sold Out toggle
});
export const DELETE = route<{ id: string }>(async (_req, { params }) => {
  await adminSession(["ADMIN"]); // destructive: ADMIN only
  await deleteMenuItem(params.id);
  return new NextResponse(null, { status: 204 });
});
