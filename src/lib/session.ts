// Edge-safe (jose only). Imported by middleware. No Node-only deps here.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = process.env.NODE_ENV === "production" ? "__Host-ac_session" : "ac_session";
const MAX_AGE_SEC = 60 * 60 * 12;

const key = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set (>= 32 chars)");
  return new TextEncoder().encode(s);
};

export type SessionPayload = { sub: string; role: "ADMIN" | "MANAGER" };

export const signSession = (p: SessionPayload) =>
  new SignJWT({ role: p.role }).setProtectedHeader({ alg: "HS256" })
    .setSubject(p.sub).setIssuedAt().setExpirationTime(`${MAX_AGE_SEC}s`).sign(key());

export async function readSession(token?: string): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload.sub && (payload.role === "ADMIN" || payload.role === "MANAGER")
      ? { sub: payload.sub, role: payload.role } : null;
  } catch { return null; }
}

export const cookieOptions = {
  httpOnly: true, sameSite: "lax" as const, path: "/", maxAge: MAX_AGE_SEC,
  secure: process.env.NODE_ENV === "production",
};
