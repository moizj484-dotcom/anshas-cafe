import { expect, test } from "@playwright/test";

const origin = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const sameOrigin = { Origin: origin, "Content-Type": "application/json" };
const validOrder = { customerName: "Sara", phone: "+92 300 1234567", pickupAt: new Date(Date.now() + 3_600_000).toISOString() };

test.describe("security headers", () => {
  test("every page carries a nonce-based CSP and hardening headers", async ({ request }) => {
    const h = (await request.get("/")).headers();
    expect(h["content-security-policy"]).toMatch(/script-src 'self' 'nonce-[^']+' 'strict-dynamic'/);
    expect(h["content-security-policy"]).not.toContain("unsafe-eval");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(h["strict-transport-security"]).toContain("max-age=");
    expect(h["x-powered-by"]).toBeUndefined();
  });
});

test.describe("API error scenarios", () => {
  test("writes without a same-origin Origin header are rejected (CSRF)", async ({ request }) => {
    expect((await request.post("/api/orders", { data: {} })).status()).toBe(403);
    expect((await request.post("/api/orders", { data: {}, headers: { Origin: "https://evil.example" } })).status()).toBe(403);
  });
  test("admin APIs require a session", async ({ request }) => {
    expect((await request.get("/api/admin/orders")).status()).toBe(401);
    expect((await request.get("/api/admin/menu")).status()).toBe(401);
    expect((await request.patch("/api/admin/orders/x", { data: { status: "READY" }, headers: sameOrigin })).status()).toBe(401);
    expect((await request.delete("/api/admin/menu/x", { headers: { Origin: origin } })).status()).toBe(401);
  });
  test("malformed JSON returns 400", async ({ request }) => {
    expect((await request.post("/api/orders", { data: "{bad", headers: sameOrigin })).status()).toBe(400);
  });
  test("non-JSON content type returns 415", async ({ request }) => {
    expect((await request.post("/api/orders", { data: "x", headers: { Origin: origin, "Content-Type": "text/plain" } })).status()).toBe(415);
  });
  test("client-supplied prices are rejected", async ({ request }) => {
    const res = await request.post("/api/orders", { headers: sameOrigin, data: { ...validOrder, items: [{ menuItemId: "x", quantity: 1, priceCents: 1 }] } });
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toBe("Validation failed");
  });
  test("an invalid reservation slot returns 400 with field errors", async ({ request }) => {
    const res = await request.post("/api/reservations", { headers: sameOrigin, data: { date: "2030-01-01", time: "08:10", partySize: 2, seating: "INDOOR_WINDOW", name: "Sara", email: "s@example.test", phone: "+92 300 1234567" } });
    expect(res.status()).toBe(400);
    expect((await res.json()).fields.time).toBeTruthy();
  });
  test("an unknown tracking ID returns 404 and leaks nothing", async ({ request }) => {
    const res = await request.get("/api/orders/AC-AAAAAA");
    expect(res.status()).toBe(404);
    expect(await res.json()).toEqual({ error: "Order not found" });
  });
  test("repeated failed logins are rate limited", async ({ request }) => {
    let last = 0, retryAfter: string | undefined;
    for (let i = 0; i < 6; i++) {
      const r = await request.post("/api/admin/login", { headers: sameOrigin, data: { email: "ratelimit@example.test", password: "wrong-password" } });
      last = r.status(); retryAfter = r.headers()["retry-after"];
    }
    expect(last).toBe(429);
    expect(Number(retryAfter)).toBeGreaterThan(0);
  });
});
