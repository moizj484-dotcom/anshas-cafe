import { NextResponse } from "next/server";
import { route } from "@/server/http";
import { SESSION_COOKIE, cookieOptions } from "@/lib/session";

export const POST = route(async () => {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return res;
});
