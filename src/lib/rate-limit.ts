// Fixed-window limiter, in-memory. Correct for a single Node process ONLY.
// For multiple instances/serverless, swap the store for Redis/Upstash behind the same signature.
const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (hits.size > 10_000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k);
  const e = hits.get(key);
  if (!e || e.resetAt < now) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }
  e.count++;
  return { ok: e.count <= limit, retryAfterSec: Math.ceil((e.resetAt - now) / 1000) };
}

/** Only trust x-forwarded-for when deployed behind a proxy you control (Vercel, nginx, etc.). */
export const clientIp = (req: Request) =>
  req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
