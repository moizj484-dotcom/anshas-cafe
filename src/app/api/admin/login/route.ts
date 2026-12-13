import { NextResponse } from "next/server";
import { route, limit, readJson } from "@/server/http";
import { HttpError, authenticate } from "@/server/auth";
import { loginInput } from "@/lib/schemas";
import { SESSION_COOKIE, cookieOptions } from "@/lib/session";

export const POST = route(async (req) => {
  limit(req, "login-ip", 20, 15 * 60_000);
  const { email, password } = loginInput.parse(await readJson(req));
  limit(req, "login", 5, 15 * 60_000, email); // brute-force guard per IP+account
  const token = await authenticate(email, password);
  if (!token) throw new HttpError(401, "Invalid email or password"); // same message for unknown email / wrong password
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, cookieOptions);
  return res;
});
