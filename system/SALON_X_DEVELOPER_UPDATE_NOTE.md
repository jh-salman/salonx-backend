# SALON X — DEVELOPER UPDATE NOTE

**Two changes to apply to your existing build**

**Date:** April 2026  
**From:** Shawn  
**Applies to:** Your existing build from the previous spec package

**See also:** [Ghost Notes — Master Build Reference](./SALON_X_ENGINE_01_GHOST_NOTES_MASTER_BUILD_REFERENCE.md) · [Engine Architecture](./SALON_X_ENGINE_ARCHITECTURE.md) · [The Living System](./SALON_X_THE_LIVING_SYSTEM.md) · [Project folder & file structure](./SalonX_FolderStructure.md)

---

## CONTEXT

You have the previous complete build reference. **Two things changed** after you received it. Everything else is unchanged. Apply these two updates and you are current.

---

## CHANGE 1 — SKINZ ENGINE: VISUAL SCOPE ADDED (MAJOR)

### What was wrong in the previous spec

SKINZ was described as a language/text adapter only. That was incorrect. **SKINZ is a full cultural morphing engine** that generates **visual + linguistic identity packages** — called **SKINS** — at four levels.

### What a SKIN actually is

```typescript
interface Skin {
  id: string
  level: 'BRAND' | 'SALON' | 'STYLIST' | 'CLIENT'
  entity_id: string
  parent_skin_id: string | null // inherits from level above

  visual: {
    palette: {
      primary: string // hex
      secondary: string
      accent: string
      background: string
      surface: string
      text_primary: string
      text_muted: string
    }
    typography: {
      heading_font: string
      heading_weight: number
      body_font: string
      body_weight: number
      number_font: string
      letter_spacing: string // 'tight' | 'normal' | 'wide'
    }
    image_treatment: {
      border_radius: number
      shadow: string
      photo_filter: string
      photo_overlay: string
    }
    density: string // 'airy' | 'balanced' | 'dense'
  }

  language: {
    tone: string // 'warm' | 'bold' | 'luxury' | 'community' | 'professional'
    energy: string // 'high' | 'grounded' | 'intimate' | 'elevated'
    formality: string // 'casual' | 'professional' | 'hybrid'
    vocabulary: {
      avoid: string[]
      prefer: string[]
      substitute: Record<string, string>
    }
  }

  trust_bridge?: {
    pre_arrival: string
    care_card_close: string
    referral_ask: string
    badge_moment: string
  }

  version: number
  is_active: boolean
  created_at: Date
  updated_at: Date
}
```

### The four-level hierarchy

1. **BRAND** — auto-generated when brand partner onboards  
2. **SALON** — owner sets at onboarding (3-step flow)  
3. **STYLIST** — personal variant, inherits from salon skin  
4. **CLIENT** — auto-generated at first session, inherits from stylist skin  

### Database changes

Replace `skinz_profiles`, `skinz_variants`, `skinz_presets` tables with:

```prisma
model Skin {
  id              String    @id @default(uuid())
  level           SkinLevel
  entity_id       String
  parent_skin_id  String?
  palette         Json
  typography      Json
  image_treatment Json
  density         String    @default("balanced")
  tone            String
  energy          String
  formality       String
  vocabulary      Json?
  trust_bridge    Json?
  trust_bridge_locked Boolean @default(false)
  observations    Json?
  last_refresh_at DateTime?
  next_refresh_due DateTime?
  version         Int       @default(1)
  is_active       Boolean   @default(true)
  created_at      DateTime  @default(now())
  updated_at      DateTime  @updatedAt

  @@index([level, entity_id])
}

enum SkinLevel {
  BRAND
  SALON
  STYLIST
  CLIENT
}

model SkinPreset {
  id              String  @id @default(uuid())
  name            String
  description     String
  sample_output   String
  palette         Json
  typography      Json
  image_treatment Json
  density         String
  tone            String
  energy          String
  formality       String
  vocabulary      Json?
  is_active       Boolean @default(true)
}
```

**Care cards:** add `skin_id String` (FK → `Skin`) on the `CareCard` model (or equivalent). Map table name with `@@map("care_cards")` if needed.

**Canva preset mapping:** the sample `getCanvaTemplate(skin.preset_id)` assumes a preset key. If not stored on `Skin`, add e.g. `canva_preset_key String?` on `Skin` / `Salon`, or derive a key from `(tone, energy, formality)`.

### Two new files to add to `src/modules/skinz-engine/`

#### `skin-resolver.ts`

```typescript
import { db } from '../../db/client'

export async function resolveSkin(
  entity_type: 'client' | 'stylist' | 'salon' | 'brand',
  entity_id: string
): Promise<any> {
  const own = await db.skin.findFirst({
    where: { entity_id, is_active: true },
    orderBy: { version: 'desc' },
  })
  if (own) return own

  // Walk up the hierarchy
  if (entity_type === 'client') {
    const client = await db.client.findUnique({ where: { id: entity_id } })
    if (!client) return getPlatformDefaultSkin()
    return resolveSkin('stylist', client.stylist_id)
  }
  if (entity_type === 'stylist') {
    const stylist = await db.user.findUnique({ where: { id: entity_id } })
    if (!stylist) return getPlatformDefaultSkin()
    return resolveSkin('salon', stylist.primary_salon_id)
  }
  if (entity_type === 'salon') {
    const salon = await db.salon.findUnique({ where: { id: entity_id } })
    if (salon?.primary_brand_id) return resolveSkin('brand', salon.primary_brand_id)
  }

  return getPlatformDefaultSkin()
}

function getPlatformDefaultSkin() {
  return {
    palette: {
      primary: '7B61FF',
      secondary: 'F15BB5',
      accent: '5AC8FA',
      background: '080808',
      surface: '0D0D22',
      text_primary: 'FFFFFF',
      text_muted: 'AAAACC',
    },
    typography: {
      heading_font: 'Bebas Neue',
      heading_weight: 700,
      body_font: 'DM Sans',
      body_weight: 400,
      number_font: 'Space Mono',
      letter_spacing: 'normal',
    },
    image_treatment: {
      border_radius: 12,
      shadow: 'none',
      photo_filter: 'none',
      photo_overlay: 'none',
    },
    density: 'balanced',
    tone: 'professional',
    energy: 'grounded',
    formality: 'hybrid',
  }
}
```

Adjust `db.client` / `db.user` / `db.salon` to match your Prisma model names (`clients` vs `client`, etc.).

#### `brand-reader.ts`

```typescript
import { claudeAPI } from '../../ai/client'
import { db } from '../../db/client'

export async function generateBrandSkin(
  brand_id: string,
  input: {
    logo_url: string
    primary_hex: string
    secondary_hex: string
    sample_copy: string
    brand_name: string
  }
) {
  const languageProfile = await claudeAPI({
    prompt: `Analyze this brand for a beauty industry platform.
      Brand: ${input.brand_name}
      Copy sample: "${input.sample_copy}"
      Return JSON only:
      {
        "tone": "warm"|"bold"|"luxury"|"community"|"professional",
        "energy": "high"|"grounded"|"intimate"|"elevated",
        "formality": "casual"|"professional"|"hybrid",
        "vocabulary": { "avoid": [], "prefer": [] }
      }`,
  })

  const lang = JSON.parse(languageProfile)

  return await db.skin.create({
    data: {
      level: 'BRAND',
      entity_id: brand_id,
      parent_skin_id: null,
      palette: {
        primary: input.primary_hex,
        secondary: input.secondary_hex,
        accent: input.primary_hex,
        background: '080808',
        surface: '0D0D22',
        text_primary: 'FFFFFF',
        text_muted: 'AAAACC',
      },
      typography: {
        heading_font: 'Bebas Neue',
        heading_weight: 700,
        body_font: 'DM Sans',
        body_weight: 400,
        number_font: 'Space Mono',
        letter_spacing: 'normal',
      },
      image_treatment: {
        border_radius: 12,
        shadow: 'none',
        photo_filter: 'none',
        photo_overlay: 'none',
      },
      density: 'balanced',
      ...lang,
      version: 1,
      is_active: true,
    },
  })
}
```

Use your real `SkinLevel` enum / Prisma enum value casing (`BRAND` vs `Brand` per schema).

### Update `skinzAdapt()` function signature

```typescript
// OLD signature:
skinzAdapt(text, salon_id, stylist_id?, context?)

// NEW signature:
skinzAdapt(text, entity_type: 'client' | 'stylist' | 'salon', entity_id, context?)
// Uses resolveSkin() internally instead of direct salon lookup
```

### Update all 6 call sites

- `src/modules/ghost-notes-engine/service.ts`
- `src/modules/signal-engine/service.ts`
- `src/modules/muse-engine/service.ts`
- `src/modules/afterburner-engine/service.ts`
- `src/modules/the-ink-engine/service.ts`
- `src/modules/the-ink-engine/template.ts`

### Update `the-ink/template.ts`

Care Card HTML renders with the **client’s resolved skin** instead of hardcoded platform colors.

```typescript
// Add skin_id field to care_cards Prisma model:
skin_id  String  // FK -> Skin

// In generateCareCard():
const skin = await resolveSkin('client', client_id)
// Store skin.id on the care card record

// In renderCareCard() HTML template -- replace hardcoded colors with:
:root {
  --bg:       ${skin.palette.background};
  --surface:  ${skin.palette.surface};
  --text:     ${skin.palette.text_primary};
  --muted:    ${skin.palette.text_muted};
  --accent:   ${skin.palette.accent};
  --radius:   ${skin.image_treatment.border_radius}px;
  --heading:  '${skin.typography.heading_font}';
  --body:     '${skin.typography.body_font}';
}
```

When `resolveSkin` returns the **platform default object** (not a DB row), ensure `generateCareCard` still sets `skin_id` nullable or creates a persisted platform default `Skin` row — pick one rule and keep it consistent.

### Update `ramp/canva.links.ts`

```typescript
// OLD: hardcoded template ID
const templateId = process.env.SALONX_TEMPLATE_ID

// NEW: per-preset template from SKINZ
import { resolveSkin } from '../skinz-engine/skin-resolver'

const skin = await resolveSkin('salon', salon_id)
const templateId = getCanvaTemplate(skin.canva_preset_key ?? skin.preset_id)

function getCanvaTemplate(preset: string): string {
  const map: Record<string, string> = {
    HIGH_ENERGY_CREATIVE: process.env.CANVA_TEMPLATE_HIGH_ENERGY!,
    LUXURY_BOUTIQUE: process.env.CANVA_TEMPLATE_LUXURY!,
    COMMUNITY_SALON: process.env.CANVA_TEMPLATE_COMMUNITY!,
    PROFESSIONAL_MODERN: process.env.CANVA_TEMPLATE_PROFESSIONAL!,
    CULTURAL_COLLECTIVE: process.env.CANVA_TEMPLATE_CULTURAL!,
  }
  return map[preset] ?? process.env.CANVA_TEMPLATE_DEFAULT!
}
```

(`canva_preset_key` / `preset_id` — implement per note above.)

### Add to `.env` / `.env.example`

```env
CANVA_TEMPLATE_HIGH_ENERGY=
CANVA_TEMPLATE_LUXURY=
CANVA_TEMPLATE_COMMUNITY=
CANVA_TEMPLATE_PROFESSIONAL=
CANVA_TEMPLATE_CULTURAL=
CANVA_TEMPLATE_DEFAULT=
```

---

## CHANGE 2 — PULSE ENDPOINTS: ADD TO ALL 9 ENGINES

The Brain dashboard polls a `/pulse` endpoint on each engine every 60 seconds. This endpoint was **not** in your previous spec.

### Add to every engine's `routes.ts`

```typescript
router.get('/pulse', auth, engineController.getPulse)
```

### Add to every engine's `controller.ts`

```typescript
getPulse: async (req, res) => {
  const pulse = await engineService.getPulse(req.salonId)
  res.json(pulse)
}
```

Use your actual auth + `salonId` accessor (`req.salonId` vs `req.salon_id` per middleware).

### Pulse payload shape (same for all engines)

```typescript
type EnginePulseStatus = 'HEALTHY' | 'ATTENTION' | 'CRITICAL' | 'IDLE'

interface EnginePulse {
  engine: string // e.g. 'GHOST_NOTES'
  status: EnginePulseStatus | 'ACTIVE' | 'INACTIVE' // SKINZ uses ACTIVE | INACTIVE
  updatedAt: Date
  observations: string[] // 1–3 plain-language observations
  metrics: Record<string, number> // key metrics driving the status
  causes?: { id: string; label: string }[]
  actions?: { id: string; label: string; impact: object }[]
}
```

**SKINZ** uses **`ACTIVE` / `INACTIVE`** only for `status` (Brain-specific contract). Widen the type or export `SkinzPulse` extending the base shape.

### The 9 pulse endpoints to add

| Method | Path |
|--------|------|
| GET | `/api/ghost-notes/pulse` |
| GET | `/api/empire/pulse` |
| GET | `/api/muse/pulse` |
| GET | `/api/signal/pulse` |
| GET | `/api/ramp/pulse` |
| GET | `/api/ink/pulse` |
| GET | `/api/referrals/pulse` |
| GET | `/api/skinz/pulse` |
| GET | `/api/dial/pulse` |

**Router alignment:** if Ghost Notes is mounted only under `/api/sessions`, add a **`/api/ghost-notes`** mount (or proxy) so the Brain can call the path above without breaking existing clients.

### SKINZ pulse — example `getPulse`

```typescript
// src/modules/skinz-engine/service.ts
async getPulse(salon_id: string): Promise<EnginePulse> {
  const adaptSuccessRate = await getAdaptSuccessRate()
  const refreshOverdue = await getRefreshOverdueSalons()
  const status =
    adaptSuccessRate >= 0.995 && refreshOverdue === 0 ? 'ACTIVE' : 'INACTIVE'

  return {
    engine: 'SKINZ',
    status,
    updatedAt: new Date(),
    observations: buildObservations(adaptSuccessRate, refreshOverdue),
    metrics: {
      adapt_call_success_rate: adaptSuccessRate,
      refresh_overdue_salons: refreshOverdue,
      skin_resolution_failures: await getSkinResolutionFailures(),
      visual_coverage_rate: await getVisualCoverageRate(),
    },
  }
}
```

Implement `getAdaptSuccessRate`, `getRefreshOverdueSalons`, etc. per your observability layer.

### Also add these two Dial endpoints (from Brain doc)

```typescript
// src/modules/the-dial-engine/routes.ts
router.post('/simulate', auth, dialController.simulate)
router.post('/apply', auth, dialController.apply)
```

Full paths: **`POST /api/dial/simulate`**, **`POST /api/dial/apply`** (subject to your `api` prefix).

---

## MIGRATION CHECKLIST

Run in this order:

1. Add `skin-resolver.ts` to `src/modules/skinz-engine/`
2. Add `brand-reader.ts` to `src/modules/skinz-engine/`
3. Run Prisma migration — new `Skin` + `SkinPreset` tables
4. Add `skin_id` field to `care_cards` table
5. Remove old `skinz_profiles`, `skinz_variants`, `skinz_presets` tables
6. Update `skinzAdapt()` signature — 6 call sites
7. Update `the-ink/template.ts` — CSS variables from skin
8. Update `ramp/canva.links.ts` — per-preset template lookup
9. Add Canva env vars to `.env` and `.env.example`
10. Add `/pulse` to all 9 engine `routes.ts` files
11. Add `getPulse()` service method to all 9 engines
12. Add `POST /api/dial/simulate` and `POST /api/dial/apply`
13. Seed 5 default skin presets

---

## WHAT DID NOT CHANGE

Everything else in your existing build is valid. No other engine logic, data models, API endpoints, PostgreSQL functions, BullMQ jobs, cron jobs, or folder structure needs to change — **except** as required to wire the items above (e.g. router mounts for `/api/ghost-notes/pulse`).

---

**SALON X · Developer Update Note · April 2026**

Two changes only. Everything else stands.
