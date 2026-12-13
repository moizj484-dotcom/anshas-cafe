import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, readSession } from "@/lib/session";

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const isDev = process.env.NODE_ENV !== "production";

function buildCsp(nonce: string) {
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'", // inline style attributes from React/Framer Motion; scripts stay strict
    "img-src 'self' data:",
    "font-src 'self'", // next/font self-hosts Google fonts at build time
    `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
    "object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const nonce = btoa(crypto.randomUUID());
  const csp = buildCsp(nonce);
  const reqHeaders = new Headers(req.headers);
  reqHeaders.set("x-nonce", nonce);
  reqHeaders.set("Content-Security-Policy", csp); // Next reads the nonce from here and stamps its own scripts
  const finish = (res: NextResponse) => { res.headers.set("Content-Security-Policy", csp); return res; };

  // CSRF defense in depth (on top of SameSite=Lax): same-origin check on all mutating API calls.
  if (pathname.startsWith("/api/") && MUTATING.has(req.method)) {
    let sameOrigin = false;
    try { sameOrigin = new URL(req.headers.get("origin") ?? "").host === req.nextUrl.host; } catch { /* malformed or missing */ }
    if (!sameOrigin) return finish(NextResponse.json({ error: "Forbidden" }, { status: 403 }));
  }

  const isAdminPage = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin");
  if (isAdminPage || isAdminApi) {
    const session = await readSession(req.cookies.get(SESSION_COOKIE)?.value);
    if (!session) {
      if (isAdminApi) return finish(NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
      const url = req.nextUrl.clone(); url.pathname = "/admin/login"; url.search = "";
      return finish(NextResponse.redirect(url));
    }
  }
  return finish(NextResponse.next({ request: { headers: reqHeaders } }));
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
