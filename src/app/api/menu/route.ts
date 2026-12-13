import { NextResponse } from "next/server";
import { route, limit } from "@/server/http";
import { listMenu, menuQuery } from "@/server/menu";

export const GET = route(async (req) => {
  limit(req, "menu", 120, 60_000);
  const sp = new URL(req.url).searchParams;
  const q = menuQuery.parse({ category: sp.get("category") ?? undefined, dietary: sp.get("dietary") ?? undefined });
  return NextResponse.json({ items: await listMenu(q) });
});
