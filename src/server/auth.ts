import "server-only";
import { hash, verify } from "@node-rs/argon2";
import { db } from "./db";
import { signSession, type SessionPayload } from "@/lib/session";

// Argon2id is the default algorithm for @node-rs/argon2.
const OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };
export const hashPassword = (pw: string) => hash(pw, OPTS);

let dummy: Promise<string> | undefined; // equalizes timing for unknown emails (no user enumeration)

export async function authenticate(email: string, password: string): Promise<string | null> {
  const user = await db.adminUser.findUnique({ where: { email } });
  const ok = await verify(user?.passwordHash ?? (await (dummy ??= hashPassword("timing-equalizer"))), password);
  if (!user || !ok) return null;
  return signSession({ sub: user.id, role: user.role } satisfies SessionPayload);
}

/** Call inside every admin service/route handler: middleware alone is not authorization. */
export function requireRole(s: SessionPayload | null, roles: SessionPayload["role"][] = ["ADMIN", "MANAGER"]) {
  if (!s) throw new HttpError(401, "Unauthorized");
  if (!roles.includes(s.role)) throw new HttpError(403, "Forbidden");
  return s;
}

export class HttpError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
