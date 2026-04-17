# SALON X — PROJECT FOLDER & FILE STRUCTURE

**Express + Prisma + PostgreSQL**

**Status:** CANONICAL — April 2026  
**Stack:** Node.js · Express · Prisma · PostgreSQL · BullMQ · Claude API · SSE

**Handoff (two documents):**

1. **What to build** — Combine or ship: [Ghost Notes — Master Build Reference](./SALON_X_ENGINE_01_GHOST_NOTES_MASTER_BUILD_REFERENCE.md), [Engine Architecture](./SALON_X_ENGINE_ARCHITECTURE.md), and [The Living System](./SALON_X_THE_LIVING_SYSTEM.md). Apply **[Developer update note](./SALON_X_DEVELOPER_UPDATE_NOTE.md)** (SKINZ visual scope + Brain `/pulse` endpoints) on top of any prior package. A single bundled `SalonX_COMPLETE_BUILD_REFERENCE.md` may be generated for external handoff if you prefer one file.
2. **Where to put it** — This document (`SalonX_FolderStructure.md`).

---

## One engine = one module

- **`src/modules/<engine-name>/`** is **one module per engine** (Ghost Notes, Empire, Muse, …). This matches the live Salon X API layout (`src/modules/...`). The folder is the ownership boundary: routes, controller, service, queries, types, and engine-specific helpers live **inside** that folder only.
- **Cross-engine behavior** uses **`src/neural-fabric/`** (events + workers), not imports of another engine’s internals. Shared layers are **`src/ai/`**, **`src/db/`**, **`src/middleware/`**, **`src/realtime/`**, **`src/sms/`**, **`src/storage/`** (today you may still use **`src/lib/`** until those folders exist).
- **Alternate name:** `src/engines/<engine>/` is allowed in other repos; **one engine → one folder**, never split across `modules/foo` and `lib/foo` for the same engine.

---

## Full layout: Better Auth · tenants · domain · engines

This is the **single canonical tree** for `salonx/api`: platform auth (Better Auth + **organization** plugin), **tenant** (salon / org) boundaries, existing **domain** modules, and **engine** modules from the system docs. Folders marked `(future)` are spec targets not necessarily present in every branch yet.

| Layer | Responsibility |
|--------|-----------------|
| **A — Config & lib** | Env, Better Auth instance, Prisma, org→salon sync, email/SMS helpers |
| **B — Middleware** | Session, salon membership, roles, errors |
| **C — Platform modules** | Auth-adjacent HTTP, user/me, salon & workspace, invites |
| **D — Tenant domain** | CRUD and flows scoped by `x-salon-id` / `activeSalonId` / org |
| **E — Engines** | Nine engines; one folder each under `modules/` |
| **F — Infrastructure** | `ai/`, `neural-fabric/`, `cron/`, `realtime/`, `db/`, `sms/`, `storage/` |
| **G — App shell** | `app.ts` / `server.ts` — mount `/api/auth`, `/api/v1`, public routes |

**Better Auth:** `GET|POST /api/auth/*` is served by **`betterAuth`** in `src/lib/auth.ts` (plugins: **bearer**, **organization**, **phoneNumber**). Do not duplicate org CRUD there; use BA’s organization APIs. **Tenant sync:** `src/lib/auth-org-sync.ts` — organization create / invitation accept → `Salon` + `SalonMembership`.

**File naming (live repo):** Many modules use `routes.<area>.ts`, `controllers.<area>.ts`, `services.<area>.ts`. That is equivalent to the spec’s `routes.ts` / `controller.ts` / `service.ts` — **one module folder, one concern**.

---

## COMPLETE DIRECTORY TREE

```
salonx/
|
+-- prisma/
|   +-- schema.prisma                  <- Prisma: User, Session, Organization, Member, Invitation, Salon, ...
|   +-- seed.ts
|   +-- migrations/
|
+-- sql/                               <- (future) PostgreSQL functions, triggers, views
|   +-- functions/
|   +-- triggers/
|   +-- views/
|   +-- indexes/
|
+-- postman/                           <- API collection (optional)
+-- scripts/
|   +-- load-sql.sh                    <- (future) apply sql/*
|
+-- src/
|   |
|   +-- index.ts                       <- process entry (listen)
|   +-- server.ts                      <- createServer / listen (if split from app)
|   +-- app.ts                         <- createApp(): express, /api/auth, /api/v1 mounts
|   |
|   +-- config/
|   |   +-- env.ts                     <- typed env (DATABASE_URL, BETTER_AUTH_*, CORS, ...)
|   |   +-- invite-app-scheme.ts       <- deep link / invite config (if used)
|   |
|   +-- types/
|   |   +-- express.d.ts               <- Request augmentation (requestId, user, salon, ...)
|   |
|   +-- lib/                           <- A — shared, not tenant-specific business modules
|   |   +-- auth.ts                    <- betterAuth({ plugins: [bearer, organization, phoneNumber] })
|   |   +-- auth-org-sync.ts           <- afterCreateOrganization / afterAcceptInvitation -> Salon
|   |   +-- prisma.ts                  <- PrismaClient singleton (migrate to db/client.ts when ready)
|   |   +-- send-org-invite-email.ts
|   |   +-- cloudinary.ts              <- media (or move under storage/)
|   |   +-- monitoring-log.ts
|   |   +-- phone-us.ts
|   |   +-- phone-business.ts
|   |
|   +-- middleware/
|   |   +-- require-auth.ts            <- session / bearer
|   |   +-- require-membership.ts      <- tenant: salon membership + roles (OWNER, ADMIN, STYLIST)
|   |   +-- async-handler.ts
|   |   +-- error-handler.ts
|   |   +-- http-error.ts
|   |   +-- not-found.ts
|   |   +-- request-id.ts
|   |   +-- validate.ts                <- (future) Zod wrapper
|   |
|   +-- modules/                       <- C + D + E — all feature modules live here
|   |   |
|   |   +-- auth/                      <- C — supplemental app auth routes (e.g. POST /api/v1/auth/signup)
|   |   |   +-- routes.auth.ts
|   |   |   +-- controllers.auth.ts
|   |   |   +-- services.auth.ts
|   |   |   +-- signup.service.ts
|   |   |
|   |   +-- user/                      <- C — GET /api/v1/me/salons, profile
|   |   +-- salon/                     <- C/D — salons list, CRUD, settings.routes (plan, ...)
|   |   +-- business/                  <- D — tenant business profile (global uniqueness rules)
|   |   +-- workspace/                 <- C — active org/salon context for dashboard
|   |   +-- preferences/               <- D — user prefs in tenant context
|   |   +-- health/                    <- C — /health
|   |   +-- invite/                    <- C — public invite landing (email links -> app)
|   |   |
|   |   +-- appointment/               <- D — calendar / visits (Ghost Notes data entry over time)
|   |   +-- client/                    <- D
|   |   +-- service/                   <- D — catalog (+ public routes if any)
|   |   +-- product/                   <- D
|   |   +-- checkout/                  <- D
|   |   +-- checkout-line-item/        <- D
|   |   +-- commission/                <- D — Empire-related persistence
|   |   +-- payment/                   <- D
|   |   +-- payout/                    <- D
|   |   +-- stripe/                    <- D — webhooks / Stripe
|   |   +-- waitlist/                  <- D
|   |   +-- work-schedule/             <- D
|   |   +-- assigned-services/         <- D
|   |   +-- upload/                    <- D — uploads, presigns
|   |   |
|   |   +-- ghost-notes-engine/        <- E — engine 01 (sessions API, consultation capture)
|   |   +-- empire-engine/             <- E — engine 02
|   |   +-- muse-engine/               <- E — engine 03
|   |   +-- signal-engine/             <- E — engine 04
|   |   +-- ramp-engine/               <- E — engine 05
|   |   +-- the-ink-engine/            <- E — engine 06
|   |   +-- afterburner-engine/        <- E — engine 07 (referrals, badges)
|   |   +-- skinz-engine/              <- E — engine 08 (+ skin-resolver.ts, brand-reader.ts per dev note)
|   |   +-- the-dial-engine/           <- E — engine 09
|   |   |
|   |   +-- (each module: routes*, controllers*, services*, optional queries.ts, types.ts)
|   |
|   +-- ai/                            <- F — Claude (future)
|   +-- neural-fabric/                 <- F — BullMQ publisher + workers (future)
|   +-- realtime/                      <- F — SSE (future)
|   +-- cron/                          <- F — node-cron jobs (future)
|   +-- db/                            <- F — optional: client.ts, redis.ts, raw.ts (today: lib/prisma.ts)
|   +-- sms/                           <- F — Twilio wrapper (future; OTP may stay in auth plugin)
|   +-- storage/                       <- F — S3/CDN
|   |
|   +-- api/                           <- G — optional central router (or keep mounts in app.ts only)
|       +-- public/
|           +-- intake.routes.ts       <- pre-arrival public form
|           +-- care.routes.ts         <- public care card page
|
+-- tests/
|   +-- modules/
|   +-- sql/
|   +-- setup.ts
|
+-- system/                            <- canon markdown (architecture, folder structure, updates)
+-- features.md                        <- branch / product notes (optional)
+-- .env
+-- .env.example
+-- package.json
+-- tsconfig.json
+-- README.md
```

### HTTP mount map (reference)

| Prefix | Source |
|--------|--------|
| `/api/auth/*` | `toNodeHandler(auth)` — Better Auth + **organization** plugin |
| `/api/v1/auth/*` | `modules/auth` — app-specific signup / helpers |
| `/api/v1/me`, `/salons`, `/salon`, `/workspace`, … | Platform + tenant modules with `requireAuth` + `requireSalonMembership` as needed |
| `/health` | `modules/health` |
| Public invite | `modules/invite` (or `api/public`) |

---

## KEY FILE CONTENTS

### `src/neural-fabric/events.ts`

```typescript
// Every event name in the system -- single source of truth
export const EVENTS = {
  SESSION_COMPLETE: 'session.complete',
  APPOINTMENT_CREATED: 'appointment.created',
  CLIENT_UPDATED: 'client.updated',
  BADGE_AWARDED: 'badge.awarded',
  REFERRAL_ATTENDED: 'referral.attended',
  LEVEL_ARRIVAL: 'muse.level.arrival',
  POST_PUBLISHED: 'ramp.post.published',
  CARE_DELIVERED: 'ink.care.delivered',
  PERIOD_CLOSED: 'empire.period.closed',
  ALERT_FIRED: 'dial.alert.fired',
  AI_QUESTIONS_READY: 'ai.questions.ready',
  PULSE_DAILY: 'pulse.daily',
} as const
```

### `src/neural-fabric/publisher.ts`

```typescript
import { Queue } from 'bullmq'
import { redis } from '../db/redis'

const queues: Record<string, Queue> = {}

function getQueue(name: string): Queue {
  if (!queues[name]) {
    queues[name] = new Queue(name, { connection: redis })
  }
  return queues[name]
}

export async function publish(event: string, payload: object, opts?: object) {
  await getQueue(event).add(event, payload, opts)
}
```

### `src/db/raw.ts`

```typescript
import { db } from './client'

// Wrappers for calling PostgreSQL functions
// The application layer calls these -- never does the math itself

export async function calculateSessionCommission(
  sessionId: string,
  stylistId: string,
  salonId: string,
  sessionDate: Date
) {
  return db.$queryRaw`
    SELECT * FROM calculate_session_commission(
      ${sessionId}::UUID,
      ${stylistId}::UUID,
      ${salonId}::UUID,
      ${sessionDate}::TIMESTAMPTZ
    )
  `
}

export async function generateKpiSnapshot(
  stylistId: string,
  salonId: string,
  periodType: 'DAILY' | 'WEEKLY' | 'MONTHLY',
  date?: Date
) {
  return db.$queryRaw`
    SELECT * FROM generate_kpi_snapshot(
      ${stylistId}::UUID,
      ${salonId}::UUID,
      ${periodType},
      ${date ?? new Date()}::DATE
    )
  `
}

export async function detectAtRiskClients(salonId: string) {
  return db.$queryRaw`
    SELECT * FROM detect_at_risk_clients(${salonId}::UUID)
  `
}

export async function processReferralAttendance(
  referredClientId: string,
  sessionId: string
) {
  return db.$queryRaw`
    SELECT * FROM process_referral_attendance(
      ${referredClientId}::UUID,
      ${sessionId}::UUID
    )
  `
}

export async function projectStylistRevenue(stylistId: string, daysAhead = 30) {
  return db.$queryRaw`
    SELECT * FROM project_stylist_revenue(
      ${stylistId}::UUID,
      ${daysAhead}::INT
    )
  `
}

export async function checkMuseLevelAdvancement(stylistId: string, salonId: string) {
  return db.$queryRaw`
    SELECT * FROM check_muse_level_advancement(
      ${stylistId}::UUID,
      ${salonId}::UUID
    )
  `
}
```

### `src/server.ts`

```typescript
import express from 'express'
import { apiRouter } from './api'
import { publicRouter } from './api/public'
import { errorMiddleware } from './middleware/error'
import { startCrons } from './cron'
import { startWorkers } from './neural-fabric'

const app = express()
app.use(express.json())

// Public routes (no auth)
app.use('/', publicRouter)

// Engine API routes (auth required)
app.use('/api', apiRouter)

// Global error handler
app.use(errorMiddleware)

// Start Neural Fabric workers + cron jobs
startWorkers()
startCrons()

app.listen(process.env.PORT ?? 3000)
```

### `src/api/index.ts`

```typescript
import { Router } from 'express'
import { auth } from '../middleware/auth'
import ghostNotesRouter from '../modules/ghost-notes-engine/routes'
import empireRouter from '../modules/empire-engine/routes'
import museRouter from '../modules/muse-engine/routes'
import signalRouter from '../modules/signal-engine/routes'
import rampRouter from '../modules/ramp-engine/routes'
import inkRouter from '../modules/the-ink-engine/routes'
import afterburnerRouter from '../modules/afterburner-engine/routes'
import skinzRouter from '../modules/skinz-engine/routes'
import dialRouter from '../modules/the-dial-engine/routes'
import realtimeRouter from '../realtime'

export const apiRouter = Router()
apiRouter.use(auth) // all /api routes require authentication

apiRouter.use('/sessions', ghostNotesRouter)
apiRouter.use('/clients', ghostNotesRouter)
apiRouter.use('/empire', empireRouter)
apiRouter.use('/muse', museRouter)
apiRouter.use('/signal', signalRouter)
apiRouter.use('/ramp', rampRouter)
apiRouter.use('/ink', inkRouter)
apiRouter.use('/referrals', afterburnerRouter)
apiRouter.use('/badges', afterburnerRouter)
apiRouter.use('/skinz', skinzRouter)
apiRouter.use('/dial', dialRouter)
apiRouter.use('/realtime', realtimeRouter)
```

### `.env.example`

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/salonx"

# Anthropic
ANTHROPIC_API_KEY=""

# Twilio
TWILIO_ACCOUNT_SID=""
TWILIO_AUTH_TOKEN=""
TWILIO_FROM_NUMBER=""

# Redis (BullMQ)
REDIS_URL="redis://localhost:6379"

# Storage (S3 or equivalent)
STORAGE_BUCKET=""
STORAGE_REGION=""
STORAGE_ACCESS_KEY=""
STORAGE_SECRET_KEY=""
STORAGE_CDN_URL=""

# App
PORT=3000
JWT_SECRET=""
APP_URL="https://salonx.com"

# Instagram
INSTAGRAM_APP_ID=""
INSTAGRAM_APP_SECRET=""
```

### `package.json` (key dependencies)

```json
{
  "dependencies": {
    "@anthropic-ai/sdk": "latest",
    "@prisma/client": "^5.0.0",
    "bullmq": "^4.0.0",
    "express": "^4.18.0",
    "ioredis": "^5.0.0",
    "node-cron": "^3.0.0",
    "twilio": "^4.0.0",
    "zod": "^3.0.0",
    "nanoid": "^5.0.0",
    "date-fns": "^3.0.0",
    "jsonwebtoken": "^9.0.0",
    "@aws-sdk/client-s3": "^3.0.0"
  },
  "devDependencies": {
    "prisma": "^5.0.0",
    "typescript": "^5.0.0",
    "tsx": "^4.0.0",
    "vitest": "^1.0.0",
    "@types/express": "latest",
    "@types/node": "latest"
  },
  "scripts": {
    "dev": "tsx watch src/server.ts",
    "build": "tsc",
    "start": "node dist/server.js",
    "migrate": "prisma migrate dev",
    "seed": "tsx prisma/seed.ts",
    "sql:load": "bash scripts/load-sql.sh",
    "test": "vitest"
  }
}
```

Implement `scripts/load-sql.sh` (or a Node script) to apply `sql/functions/*.sql`, then triggers, views, and `sql/indexes/all_indexes.sql` in dependency order. `psql` cannot load a directory with `-f` alone; enumerate files explicitly.

---

## SETUP SEQUENCE (first time)

```bash
# 1. Install dependencies
npm install

# 2. Set up environment
cp .env.example .env
# -> fill in all values

# 3. Run Prisma migrations (creates all tables)
npm run migrate

# 4. Load PostgreSQL functions, triggers, views, indexes
npm run sql:load

# 5. Seed the database
npm run seed

# 6. Start dev server
npm run dev
```

---

## ANSWER TO YOUR QUESTION (HANDOFF)

Do not zip scattered engine spec files for a new developer if you can avoid it. Prefer one combined build reference plus this layout doc.

**Your developer gets:**

1. **What to build** — `SalonX_COMPLETE_BUILD_REFERENCE.md` (generate by merging the canon docs in `system/`, or ship the three linked references above).
2. **Where to put it** — This file: **`SalonX_FolderStructure.md`**.

That is the complete handoff.

---

**SALON X · FOLDER STRUCTURE · Express + Prisma · Canonical April 2026**
