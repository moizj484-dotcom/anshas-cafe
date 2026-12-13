# Ansha's Cafe

Next.js 15 (App Router) + TypeScript + Tailwind + Framer Motion, PostgreSQL via Prisma. Deployed on Vercel with Neon.

> Status: written but never executed by its author's tooling (no network in the build sandbox). Run the **Verify** steps before trusting any of it.

## 1. Local setup

```bash
cd anshas-cafe
cp .env.example .env

# Postgres in Docker (main DB + throwaway test DB)
docker run --name anshas-pg -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:16
docker exec anshas-pg createdb -U postgres anshas_cafe
docker exec anshas-pg createdb -U postgres anshas_cafe_test

# Fill .env:
#   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/anshas_cafe
#   DIRECT_URL=postgresql://postgres:postgres@localhost:5432/anshas_cafe
#   TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/anshas_cafe_test
#   SESSION_SECRET=$(openssl rand -base64 48)
#   SEED_ADMIN_EMAIL=you@example.com   SEED_ADMIN_PASSWORD=<12+ chars>

npm install
npx prisma validate
npx prisma migrate dev --name init     # creates prisma/migrations/ (COMMIT this folder)
npm run db:seed
npm run dev                            # http://localhost:3000
```

## 2. Verify

```bash
npm run typecheck
npm run lint
npm audit --omit=dev

# Unit + integration tests (integration needs the test DB migrated first)
DATABASE_URL="$TEST_DATABASE_URL" DIRECT_URL="$TEST_DATABASE_URL" npx prisma migrate deploy
npm test

# End-to-end (builds and starts a production server; needs the dev DB seeded)
npx playwright install chromium
E2E_ADMIN_EMAIL=you@example.com E2E_ADMIN_PASSWORD='<password>' npm run e2e
```

E2E notes: the rate limiter is in memory, so re-running within 10 minutes against the same server may hit limits. Stop the server between runs. Order and pickup tests skip themselves when the cafe is closed.

## 3. Deploy: Vercel + Neon

1. **Neon**: create a project in AWS Singapore (`ap-southeast-1`, closest to Pakistan). From the connection dialog copy two strings: the **pooled** one (host contains `-pooler`) and the **direct** one.
2. **Git**: `git init && git add . && git commit -m "Initial commit"`, then push to a private GitHub repo. Confirm `prisma/migrations/` is committed.
3. **Vercel**: Import the repo. Vercel runs the `vercel-build` script, which applies migrations and builds. Add environment variables (Production, and Preview if wanted):

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | pooled string + `?sslmode=require&pgbouncer=true&connect_timeout=15` |
   | `DIRECT_URL` | direct string + `?sslmode=require` |
   | `SESSION_SECRET` | output of `openssl rand -base64 48` (use a different one from local) |

   Do not set `SEED_*` or `E2E_*` on Vercel.
4. **Seed production once**, from your machine:
   ```bash
   DATABASE_URL="<DIRECT string>" DIRECT_URL="<DIRECT string>" \
   SEED_ADMIN_EMAIL=owner@yourdomain.pk SEED_ADMIN_PASSWORD='<strong password>' npm run db:seed
   ```
   Then replace the placeholder menu data (prices, allergens, origins) from `/admin`.
5. **Domain + HTTPS**: Vercel, Project, Settings, Domains, add your domain and set the DNS records it shows. HTTPS certificates are automatic. The HSTS header includes `preload`; remove `preload` from `next.config.ts` unless you intend to submit the domain to the preload list.
6. **Error monitoring** (not yet set up): `npx @sentry/wizard@latest -i nextjs`, then add your Sentry ingest host to `connect-src` in `src/middleware.ts` or reports will be blocked by the CSP. Vercel's runtime logs work meanwhile.
7. **Backups**: Neon keeps point-in-time history (retention depends on your plan, so check it) and supports branch-based restore. For an independent copy: `pg_dump "<DIRECT string>" -Fc -f backup-$(date +%F).dump`, stored somewhere encrypted. The dump contains customer names and phone numbers.

## 4. Known limitations

- **Rate limiter is in-memory.** On Vercel each serverless instance has its own counters, so limits are weak under load. Move to Upstash Redis (Vercel Marketplace) behind the same `rateLimit()` signature in `src/lib/rate-limit.ts`.
- `style-src` allows `'unsafe-inline'` (React/Framer Motion inline style attributes). Scripts are strict (nonce + `strict-dynamic`).
- All pages render dynamically (needed for per-request CSP nonces), so there is no static page caching.
- No email or SMS. Guests keep a booking reference and order tracking ID.
- Prices, allergens, origins and site copy are placeholders to confirm. Contact details in `src/content/site.ts` are placeholders.

## 5. Project structure

```text
anshas-cafe/
├── .github
│   └── workflows
│       └── ci.yml
├── e2e
│   ├── admin.spec.ts
│   ├── api.spec.ts
│   ├── journeys.spec.ts
│   └── responsive.spec.ts
├── prisma
│   ├── schema.prisma
│   └── seed.ts
├── src
│   ├── app
│   │   ├── admin
│   │   │   ├── login
│   │   │   │   └── page.tsx
│   │   │   ├── layout.tsx
│   │   │   └── page.tsx
│   │   ├── api
│   │   │   ├── admin
│   │   │   │   ├── login
│   │   │   │   │   └── route.ts
│   │   │   │   ├── logout
│   │   │   │   │   └── route.ts
│   │   │   │   ├── menu
│   │   │   │   │   ├── [id]
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── route.ts
│   │   │   │   ├── orders
│   │   │   │   │   ├── [id]
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── route.ts
│   │   │   │   └── reservations
│   │   │   │       ├── [id]
│   │   │   │       │   └── route.ts
│   │   │   │       └── route.ts
│   │   │   ├── menu
│   │   │   │   └── route.ts
│   │   │   ├── orders
│   │   │   │   ├── [trackingId]
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   └── reservations
│   │   │       ├── availability
│   │   │       │   └── route.ts
│   │   │       └── route.ts
│   │   ├── menu
│   │   │   └── page.tsx
│   │   ├── order
│   │   │   └── [trackingId]
│   │   │       └── page.tsx
│   │   ├── reserve
│   │   │   └── page.tsx
│   │   ├── error.tsx
│   │   ├── global-error.tsx
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx
│   │   └── page.tsx
│   ├── components
│   │   ├── admin
│   │   │   ├── Dashboard.tsx
│   │   │   ├── MenuPanel.tsx
│   │   │   ├── OrdersPanel.tsx
│   │   │   ├── ReservationsPanel.tsx
│   │   │   ├── types.ts
│   │   │   └── usePoll.ts
│   │   ├── cart
│   │   │   ├── CartButton.tsx
│   │   │   ├── CartDrawer.tsx
│   │   │   └── CartProvider.tsx
│   │   ├── layout
│   │   │   ├── Footer.tsx
│   │   │   └── Header.tsx
│   │   ├── menu
│   │   │   ├── CustomizeSheet.tsx
│   │   │   ├── MenuCard.tsx
│   │   │   └── MenuExplorer.tsx
│   │   ├── reserve
│   │   │   └── ReservationForm.tsx
│   │   ├── ui
│   │   │   ├── Button.tsx
│   │   │   ├── ConfirmButton.tsx
│   │   │   ├── Field.tsx
│   │   │   ├── Magnetic.tsx
│   │   │   ├── Pills.tsx
│   │   │   ├── Sheet.tsx
│   │   │   ├── Stepper.tsx
│   │   │   └── Tag.tsx
│   │   ├── AutoRefresh.tsx
│   │   ├── OpenStatus.tsx
│   │   ├── Providers.tsx
│   │   ├── RevealLines.tsx
│   │   ├── SectionHead.tsx
│   │   └── VisitSection.tsx
│   ├── content
│   │   └── site.ts
│   ├── lib
│   │   ├── client-api.ts
│   │   ├── config.ts
│   │   ├── hours.ts
│   │   ├── labels.ts
│   │   ├── money.ts
│   │   ├── pricing.ts
│   │   ├── rate-limit.ts
│   │   ├── schemas.ts
│   │   ├── session.ts
│   │   └── types.ts
│   ├── server
│   │   ├── auth.ts
│   │   ├── db.ts
│   │   ├── http.ts
│   │   ├── menu.ts
│   │   ├── orders.ts
│   │   └── reservations.ts
│   └── middleware.ts
├── tests
│   ├── stubs
│   │   └── server-only.ts
│   ├── hours.test.ts
│   ├── pricing.test.ts
│   ├── reservations.integration.test.ts
│   └── schemas.test.ts
├── .env.example
├── .eslintrc.json
├── .gitignore
├── next.config.ts
├── package.json
├── playwright.config.ts
├── postcss.config.mjs
├── README.md
├── tailwind.config.ts
├── tsconfig.json
├── vercel.json
└── vitest.config.ts
```
