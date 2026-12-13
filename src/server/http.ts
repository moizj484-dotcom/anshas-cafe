import "server-only";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ZodError } from "zod";
import { Prisma } from "@prisma/client";
import { HttpError, requireRole } from "./auth";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { SESSION_COOKIE, readSession, type SessionPayload } from "@/lib/session";

class TooManyRequests extends HttpError {
  constructor(public retryAfter: number) { super(429, "Too many requests. Please try again shortly."); }
}

/** Throws 429 when the caller exceeds `max` hits per window for this bucket. */
export function limit(req: Request, bucket: string, max: number, windowMs: number, extra = "") {
  const r = rateLimit(`${bucket}:${clientIp(req)}:${extra}`, max, windowMs);
  if (!r.ok) throw new TooManyRequests(r.retryAfterSec);
}

export async function readJson(req: Request): Promise<unknown> {
  if (!req.headers.get("content-type")?.includes("application/json")) throw new HttpError(415, "Expected JSON");
  const text = await req.text();
  if (text.length > 20_000) throw new HttpError(413, "Request too large");
  try { return JSON.parse(text); } catch { throw new HttpError(400, "Malformed JSON"); }
}

export async function adminSession(roles?: SessionPayload["role"][]) {
  const s = await readSession((await cookies()).get(SESSION_COOKIE)?.value);
  return requireRole(s, roles);
}

/** Central error mapping: validation -> 400, known domain errors -> their status, anything else -> generic 500. */
export function route<P = Record<string, string>>(fn: (req: Request, ctx: { params: P }) => Promise<Response>) {
  return async (req: Request, ctx?: { params: Promise<P> }) => {
    try {
      return await fn(req, { params: (await ctx?.params) as P });
    } catch (e) {
      if (e instanceof ZodError) return NextResponse.json({ error: "Validation failed", fields: e.flatten().fieldErrors }, { status: 400 });
      if (e instanceof TooManyRequests) return NextResponse.json({ error: e.message }, { status: 429, headers: { "Retry-After": String(e.retryAfter) } });
      if (e instanceof HttpError) return NextResponse.json({ error: e.message }, { status: e.status });
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") return NextResponse.json({ error: "Not found" }, { status: 404 });
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return NextResponse.json({ error: "Already exists" }, { status: 409 });
      console.error("[api] unhandled", e instanceof Error ? e.message : "unknown"); // never echo internals/PII to the client
      return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
  };
}
