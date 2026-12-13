import { NextResponse } from "next/server";
import { route, readJson, adminSession } from "@/server/http";
import { listMenu, createMenuItem, menuQuery } from "@/server/menu";
import { menuItemCreate } from "@/lib/schemas";

export const GET = route(async () => {
  await adminSession();
  return NextResponse.json({ items: await listMenu(menuQuery.parse({})) });
});
export const POST = route(async (req) => {
  await adminSession();
  return NextResponse.json({ item: await createMenuItem(menuItemCreate.parse(await readJson(req))) }, { status: 201 });
});
