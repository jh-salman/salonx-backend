# SALON X — ENGINE 01: GHOST NOTES

**Consultation Intelligence Engine — Master Build Reference**

**Status:** CANONICAL — April 2026  
**Stack:** React Native · Express · Prisma · PostgreSQL · Claude API  
**Includes:** Engine 09 (THE DIAL) interactions — full 9-engine map

**See also:** [SALON X — THE LIVING SYSTEM](./SALON_X_THE_LIVING_SYSTEM.md) (Neural Fabric as 10th element, event registry, Pulse, phase-2 gaps) · [Project folder & file structure](./SalonX_FolderStructure.md) · [Developer update note — April 2026](./SALON_X_DEVELOPER_UPDATE_NOTE.md).

---

## TABLE OF CONTENTS

1. [What Is Ghost Notes](#1-what-is-ghost-notes)
2. [Design Constraints](#2-design-constraints)
3. [What Ghost Notes Captures](#3-what-ghost-notes-captures)
4. [The 5-Stage Pipeline](#4-the-5-stage-pipeline)
5. [Screen Architecture](#5-screen-architecture)
6. [Data Models](#6-data-models)
7. [API Endpoints](#7-api-endpoints)
8. [AI Integration — 3 Claude API Calls](#8-ai-integration--3-claude-api-calls)
9. [Engine Interaction Map — All 9 Engines](#9-engine-interaction-map--all-9-engines)
10. [UX + Frontend Requirements](#10-ux--frontend-requirements)
11. [Async Event Architecture](#11-async-event-architecture)
12. [Performance Rules + Hard Constraints](#12-performance-rules--hard-constraints)
13. [Edge Cases](#13-edge-cases)
14. [Success Criteria — Done When](#14-success-criteria--done-when)
- [Appendix — Quick Reference](#appendix--quick-reference)

---

## 1. WHAT IS GHOST NOTES

Ghost Notes is the **origin engine**. It is the single source of truth for every piece of intelligence in the Salon X system. Every other engine — without exception — either receives its data directly from Ghost Notes at session close, or reads from the client record that Ghost Notes continuously builds.

It is not a form. It is not a CRM. It is not a note-taking tool. It is a living, compounding intelligence layer that captures what matters, in the flow of work, and makes the entire platform smarter with every session.

**The name:** In music, ghost notes are the barely-heard beats between the main strokes — invisible to the listener, essential to the groove. Remove them and the rhythm collapses. Ghost Notes in Salon X is the same: the intelligence that exists beneath every appointment, making the stylist feel psychic and the client feel known, without either of them thinking about a platform.

**The role:** Remove Ghost Notes and the platform becomes scheduling software. With Ghost Notes, it is the OS for the most important creative relationship in the salon industry.

**The tense:** **PRESENT.** Captures what is happening now. Builds the record that powers past (The Dial — Rewind mode) and future (The Dial — Projection + Scenario modes).

---

## 2. DESIGN CONSTRAINTS

These are **non-negotiable**. Every build decision must pass all of these tests.

- Capture happens inside the workflow — never outside it.
- No stylist ever feels like they are doing admin.
- Every captured data point serves the Tribe — stylist, client, or salon.
- Speed is sacred — no step adds friction to the appointment.
- The intelligence compounds: each visit makes the next one better.
- Ghost Notes never evaluates the stylist — it witnesses them.
- **The stylist is always the author. The AI is the research assistant.**

---

## 3. WHAT GHOST NOTES CAPTURES

### Client Intelligence (persistent — never session-scoped)

- Full visit history — every service, date, stylist
- Formula archive — versioned notes per session, never overwritten
- Lifestyle notes — hair routine, styling time, job, activities. Anything that shapes what the hair must do.
- Expectation images — photo gallery: `{ url, caption, added_at, session_id }[]`
- Product history — back bar used + retail purchased across all sessions
- Referral record — who they referred, when, badge status (fed back by AFTERBURNER)
- Notes — persistent freeform field
- Focus tag — e.g. "Color Client", "Extension Client"

### Session Intelligence (per session)

- Client type classification: `NEW_CLIENT` | `RETURNING_CLIENT`
- Services requested (client's words) + services performed (stylist's confirmed record)
- Formula notes — technique, developer, timing, application method
- Back bar products used — logged from product catalog
- Retail suggestions — what stylist recommended for home
- Before photo URL + After photo URL
- Care instructions — AI-drafted, stylist-confirmed
- Rebook interval + rebook confirmed flag
- AI-generated follow-up questions (pre-loaded before appointment opens)

---

## 4. THE 5-STAGE PIPELINE

Ghost Notes operates as a 5-stage pipeline. Each stage is discrete. Each stage feeds the next. Stage 4 also dispatches to all downstream engines simultaneously.

### STAGE 1 — APPOINTMENT CREATION

**Trigger:** Appointment saved in Screen 1 or Screen 3 (Calendar)

**Logic:**

- `IF clients.visit_count == 0` → `client_type = NEW_CLIENT`
- `IF clients.visit_count > 0` → `client_type = RETURNING_CLIENT`

**NEW_CLIENT:**

- Badge flag set on appointment record
- Orange "NEW" pill rendered on appointment card in Screen 1
- Default onboarding question set queued for Screen 2 consultation tab

**RETURNING_CLIENT:**

- Claude API call fires immediately (async): generate 3 follow-up questions from last session data
- Full prior record queued: last service, formula, visit date, product history, lifestyle notes, expectation images
- All data ready before stylist opens the appointment

**DB write:** `sessions` record created with `session_status = IN_PROGRESS`

### STAGE 2 — PRE-ARRIVAL INTELLIGENCE SURFACE

**Trigger:** Stylist taps appointment → Screen 2 opens

**API call:** `GET /api/sessions/:appointment_id` — must return **< 800ms**

**NEW CLIENT — Screen 2 loads:**

- 5 onboarding questions in consultation tab (salon-customizable via SKINZ)
- Empty client profile ready for first-entry capture

**RETURNING CLIENT — Screen 2 loads:**

- Last service + date
- Last formula notes
- Product history
- Lifestyle notes
- Expectation images gallery
- 3 AI follow-up questions as tappable prompt cards in consultation tab

**Rule:** Nothing is blank for a returning client. Nothing requires setup. The stylist's first move is a conversation.

### STAGE 3 — AT-CHAIR CONSULTATION CAPTURE

**Location:** Screen 2 — 5 tabs. Stylist never leaves this screen during the appointment.

**Auto-save:** `PATCH /api/sessions/:session_id` fires silently on every tab change. No save button. No loading indicator. No toast. No confirmation.

**TAB 1 — INFO**

- Client basics (pre-populated from `clients` record)
- Lifestyle notes field — persistent, client-scoped, not session-scoped
- Expectation images gallery — add from camera or library. Optional caption prompt.

**TAB 2 — CONSULTATION** ← Core Ghost Notes capture zone

- Service requested (free text or quick-select — client's words)
- Service suggested / performed (stylist adds from tap list + free text)
- Formula / technique notes (free text)
- Back bar products used (searchable modal from salon's active product catalog — tap to log)
- Retail suggestions (tap to flag — pushed to Screen 4 checkout queue and THE INK)
- AI follow-up questions displayed as gray tappable prompt cards above capture fields
  - Tap card = "asked"
  - Record response below
  - Never mandatory

**TAB 3 — CREATE**

- Before photo + After photo
- Source: device camera or photo library
- Stored to CDN → URLs written to `sessions.photo_before_url` / `sessions.photo_after_url`
- These photos are the primary visual feed for RAMP

**TAB 4 — CARE**

- AI-drafted care instructions displayed in editable text field
- "Looks good" confirm button + manual edit capability
- Stylist must confirm (one tap) before Care Card can be sent
- This is the fuel for THE INK engine

**TAB 5 — REBOOK**

- AI-suggested return interval + service pre-filled
- Stylist can override both
- "Book Now" → opens calendar date picker pre-set to suggested date
- Confirmation writes `sessions.rebook_confirmed = true`

### STAGE 4 — INTELLIGENCE COMPILATION

**Trigger:** Stylist taps "Complete Visit" → `POST /api/sessions/:session_id/complete`

**What happens:**

- Session record locked: `session_status = COMPLETE`
- `clients.visit_count` incremented
- All 8 engine dispatches queued via BullMQ (async — none block the UI)
- Response to frontend: **< 1 second**

See [Section 11 — Async Event Architecture](#11-async-event-architecture) for full dispatch specs.

### STAGE 5 — REBOOK + CLOSE → SCREEN 4

- Checkout auto-builds: `services_performed[]` + `retail_suggestions[]` populate Screen 4 without re-entry
- Screen 4 (The Climax) activates: co-brand product placement, RAMP post trigger, Care Card send, referral link
- Rebook confirmation: next appointment drops into Screen 3 calendar pre-populated
- All downstream engine events are in flight via BullMQ

---

## 5. SCREEN ARCHITECTURE

| Screen | Location | Ghost Notes Role |
|--------|----------|------------------|
| Screen 1 | Appointment card | Renders NEW badge pill on appointment tile when `client_type = NEW_CLIENT` |
| Screen 2 — Header | Persistent (never scrolls away) | Avatar, name, phone, `visit_count`, `focus_tag`, notes, referral badge indicator |
| Screen 2 — INFO tab | Tab 1 | Pre-populated basics. Lifestyle notes. Expectation images gallery. |
| Screen 2 — CONSULTATION tab | Tab 2 | Core capture zone. AI prompt cards. All session intel. |
| Screen 2 — CREATE tab | Tab 3 | Before/after photo capture. Writes to CDN + session record. |
| Screen 2 — CARE tab | Tab 4 | AI-drafted care instructions. Stylist confirms. Feeds THE INK. |
| Screen 2 — REBOOK tab | Tab 5 | AI interval + service suggestion. One-tap to Calendar. |
| Screen 3 | Calendar | Appointment creation point. Classification fires when appointment is saved. |
| Screen 4 | Checkout (The Climax) | Receives `retail_suggestions[]` + session data. Auto-builds checkout. |

---

## 6. DATA MODELS

### `sessions` table

```prisma
model Session {
  id                  String    @id @default(uuid())
  client_id           String
  stylist_id          String
  appointment_id      String    @unique
  salon_id            String
  session_date        DateTime
  client_type         ClientType  // NEW_CLIENT | RETURNING_CLIENT
  session_status      SessionStatus  // IN_PROGRESS | COMPLETE | CANCELLED

  // Capture fields
  services_requested  String[]  // client's words
  services_performed  String[]  // stylist's confirmed record — required before checkout
  formula_notes       String?   // versioned — never overwrite prior sessions
  back_bar_products   String[]  // FK → products catalog
  retail_suggestions  String[]  // FK → products catalog → pushed to Screen 4

  // AI outputs
  care_instructions   String?   // AI-drafted, stylist-confirmed → feeds THE INK

  // Media
  photo_before_url    String?
  photo_after_url     String?

  // Rebook
  rebook_interval_days  Int?
  rebook_confirmed      Boolean  @default(false)

  // Checkout
  checkout_complete   Boolean   @default(false)

  created_at          DateTime  @default(now())
  updated_at          DateTime  @updatedAt

  client              Client    @relation(fields: [client_id], references: [id])
  stylist             User      @relation(fields: [stylist_id], references: [id])
}

enum ClientType {
  NEW_CLIENT
  RETURNING_CLIENT
}

enum SessionStatus {
  IN_PROGRESS
  COMPLETE
  CANCELLED
}
```

### `clients` table — Ghost Notes fields

```prisma
model Client {
  id                    String    @id @default(uuid())
  salon_id              String
  stylist_id            String    // primary stylist

  // Core
  full_name             String
  phone                 String    @unique
  email                 String?
  avatar_url            String?

  // Ghost Notes — visit intelligence
  visit_count           Int       @default(0)  // auto-incremented at checkout
  focus_tag             String?   // e.g. "Color Client"
  notes                 String?   // persistent freeform

  // Ghost Notes — persistent intelligence (NOT session-scoped)
  lifestyle_notes       String?   // hair routine, styling time, activities, job
  expectation_images    Json?     // [{ url, caption, added_at, session_id }]

  // AFTERBURNER — referral
  referred_by_stylist_id  String?
  referred_by_client_id   String?
  referral_code_used      String?
  referral_count          Int     @default(0)  // auto-incremented by AFTERBURNER
  badge_count             Int     @default(0)  // auto-incremented by AFTERBURNER

  // SMS
  opt_in_sms            Boolean   @default(false)  // required before any outbound SMS

  created_at            DateTime  @default(now())
  updated_at            DateTime  @updatedAt

  sessions              Session[]
}
```

### `consultation_questions` table

```prisma
model ConsultationQuestion {
  id              String    @id @default(uuid())
  salon_id        String
  question_text   String
  question_type   QuestionType  // NEW_CLIENT | RETURNING_CLIENT | AI_GENERATED
  display_order   Int
  is_active       Boolean   @default(true)
  skinz_variant   String?   // SKINZ-adapted version for specific salon cultures

  created_at      DateTime  @default(now())
}

enum QuestionType {
  NEW_CLIENT
  RETURNING_CLIENT
  AI_GENERATED
}
```

> **Note:** These models are **canonical reference** for implementation. Align with existing Prisma schema (`Appointment`, `Client`, etc.) via migration or mapping layer as the codebase evolves.

---

## 7. API ENDPOINTS

### Session Lifecycle

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/sessions/:appointment_id` | Returns full Ghost Notes payload for Screen 2. Client record + prior session data + pre-loaded questions + AI follow-ups. **< 800ms** required. |
| PATCH | `/api/sessions/:session_id` | Progressive auto-save. Fires silently on tab change. No UI feedback whatsoever. |
| POST | `/api/sessions/:session_id/complete` | Locks session. Fires all 8 engine dispatches via BullMQ. Returns success to frontend **< 1s**. |

### Client Record

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients/:client_id` | Full client record for Screen 2 persistent header. |
| PATCH | `/api/clients/:client_id` | Update client profile fields (lifestyle notes, expectation images, etc.). |
| GET | `/api/clients/:client_id/history` | Paginated session history — 10 per page, most recent first. |

### AI Endpoints (Claude API)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/followup-questions` | Input: `{ last_service, days_since_last_visit, formula_notes, client_notes }` → Returns `string[]` of 3 questions. |
| POST | `/api/ai/care-instructions` | Input: `{ services_performed[], back_bar_products[], client_notes }` → Returns plain text string. |
| POST | `/api/ai/rebook-interval` | Input: `{ service_type, visit_history[] }` → Returns `{ interval_days: number, suggested_service: string }`. |

---

## 8. AI INTEGRATION — 3 CLAUDE API CALLS

### Call 1 — Follow-Up Question Generation

- **Fires:** Appointment creation — `RETURNING_CLIENT` only
- **Async:** Yes — queued immediately, result ready before stylist opens appointment

**Input:**

```json
{
  "last_service": "Balayage + Toner",
  "days_since_last_visit": 54,
  "formula_notes": "Olaplex 1/2, 20vol, pulled to ends",
  "client_notes": "Wants to go lighter over time. Fine hair — careful with bleach timing."
}
```

**Prompt instruction to Claude:**

> Generate 3 concise, warm follow-up questions a stylist can use to open a consultation with this returning client. Return ONLY a JSON array of 3 strings. Questions should feel like natural conversation, not a form.

**Output format:**

```json
[
  "How has your color held up since your last balayage?",
  "Has your routine changed at all — are you still using the same products at home?",
  "Are you still thinking about going a little lighter over time?"
]
```

**Display:** Consultation tab — gray tappable prompt cards above capture fields. Tap = "asked". Never mandatory.

### Call 2 — Care Instruction Generation

- **Fires:** On `POST /api/sessions/:session_id/complete`
- **Async:** Yes — part of the BullMQ dispatch chain

**Input:**

```json
{
  "services_performed": ["Balayage", "Toner", "Olaplex Treatment"],
  "back_bar_products": ["Olaplex No.1", "Olaplex No.2", "Redken Shades EQ"],
  "client_notes": "Fine hair, heat styling daily, wants to maintain brightness"
}
```

**Prompt instruction to Claude:**

> Write 2–4 care instruction sentences for this client based on the services and products used. Use warm, plain language. No jargon. Return plain text only — no formatting, no lists, no headers.

**Output:** Plain text string → displayed in CARE tab for stylist confirmation → passes to THE INK

**SKINZ:** Output passes through SKINZ tone layer before display. Original stored unmodified in DB.

### Call 3 — Rebook Interval Suggestion

- **Fires:** REBOOK tab open

**Input:**

```json
{
  "service_type": "Balayage",
  "visit_history": [
    { "service": "Balayage", "days_ago": 54 },
    { "service": "Balayage", "days_ago": 112 },
    { "service": "Toner", "days_ago": 28 }
  ]
}
```

**Output:**

```json
{
  "interval_days": 49,
  "suggested_service": "Balayage + Toner"
}
```

**Display:** REBOOK tab — pre-filled. Stylist can override both values.

**Base intervals by service type** (floor values before AI refinement):

| Category | Days |
|----------|------|
| Color / Balayage | 42–56 |
| Haircut | 28–42 |
| Toner / Gloss | 21–35 |
| Extension maintenance | 42–56 |
| Keratin treatment | 84–112 |

---

## 9. ENGINE INTERACTION MAP — ALL 9 ENGINES

Ghost Notes is the origin engine. It feeds all 8 other engines. One engine (AFTERBURNER) also writes back to Ghost Notes.

### → ENGINE 02: EMPIRE (Commission Engine)

**What Ghost Notes sends at session close:**

| Payload | Field | Purpose |
|---------|-------|---------|
| Services performed | `services_performed[]` | Service commission calculation |
| Retail suggestions (confirmed at checkout) | `retail_suggestions[]` | Retail commission calculation |
| Session date + stylist ID | `session_date`, `stylist_id` | Period tallies (daily/weekly/monthly) |

**Why it matters:** EMPIRE never asks the stylist for data manually. It reads directly from the session record. No Ghost Notes session = no EMPIRE output.

### → ENGINE 03: MUSE (Growth Path Engine)

**What Ghost Notes sends at session close:**

| Payload | Purpose |
|---------|---------|
| `services_performed[]` + derived complexity score | Growth event trigger for MUSE assessment |
| Session consistency pattern | How regularly the stylist is performing at each complexity level |
| `client_type = NEW_CLIENT` flag | MUSE notes new client acquisition pattern |

**Why it matters:** MUSE watches what stylists actually do, session by session. Ghost Notes is the behavioral record. MUSE interprets the arc.

### → ENGINE 04: SIGNAL (Nudge Engine)

**What Ghost Notes sends at session close:**

| Payload | Purpose |
|---------|---------|
| Updated client record | SIGNAL recalibrates nudge logic for that stylist/client pair |
| KPI data: service count, retail ratio | Powers warm stylist view + precise manager view |
| `rebook_confirmed` status | SIGNAL monitors retention patterns — nudges when intervals break |

**Why it matters:** SIGNAL's intelligence source is Ghost Notes. Every nudge is grounded in real session data. SIGNAL is the voice. Ghost Notes is the information.

### → ENGINE 05: RAMP (Social + Commerce Engine)

**What Ghost Notes sends at session close:**

| Payload | Field | Purpose |
|---------|-------|---------|
| Before photo | `photo_before_url` | Primary visual for social post |
| After photo | `photo_after_url` | Primary visual for social post |
| Services performed | `services_performed[]` | AI-written post caption generation |
| Back bar products | `back_bar_products[]` | Brand tags auto-populated |

**Why it matters:** RAMP cannot post without Ghost Notes. The entire social post brief — caption, photos, brand tags — is assembled from what Ghost Notes captured. RAMP receives a structured payload at session close, ready for one-touch posting.

### → ENGINE 06: THE INK (Care Card Engine)

**What Ghost Notes sends at session close:**

| Payload | Purpose |
|---------|---------|
| `care_instructions` (AI-drafted, stylist-confirmed) | THE INK's primary content |
| `services_performed[]` | Makes care instructions service-specific |
| `back_bar_products[]` + `retail_suggestions[]` | Product references woven into care language |

**Why it matters:** THE INK formats, styles, and delivers the Care Card. But every word of intelligence inside it came from Ghost Notes.

**Flow:** Ghost Notes intelligence → THE INK formats → SKINZ adapts tone → delivered to client

### → ENGINE 07: AFTERBURNER (Referral + Appreciation Engine)

**What Ghost Notes sends at session close:**

| Payload | Purpose |
|---------|---------|
| `rebook_confirmed = true` | Satisfaction signal — high-rebook clients are prime referral candidates |
| Session close event | AFTERBURNER checks referral eligibility for this client |

**← REVERSE FEED — AFTERBURNER writes back to Ghost Notes:**

| Payload | Purpose |
|---------|---------|
| `badge_awarded` event | Written to client record. Badge indicator appears in Screen 2 header on referring client's next appointment — before stylist says a word. |

This is the only engine that writes back to Ghost Notes after session close. The badge must surface in Screen 2 at the start of the next appointment. The stylist is prepared. The moment is human.

### → ENGINE 08: SKINZ (Cultural Morphing Engine)

SKINZ is not a linear dispatch. It is a **pre-render wrapper** applied to all Ghost Notes AI outputs before display.

| Ghost Notes Output | SKINZ Wraps |
|--------------------|-------------|
| AI follow-up questions | Tone-adapted per salon culture before consultation tab displays them |
| AI care instruction drafts | Tone-adapted before stylist sees them in CARE tab |
| Rebook suggestion copy | Tone-adapted before REBOOK tab displays |

**Rule:** Original AI text stored in DB unmodified. SKINZ adaptation is display-only and non-destructive.

### → ENGINE 09: THE DIAL (Predictive Intelligence Engine)

**What Ghost Notes sends — continuously:**

| Payload | Purpose |
|---------|---------|
| Every session record written | Core dataset for The Dial's REWIND (history arc) mode |
| Formula archive per client | The Dial shows full technique evolution over time |
| Rebook patterns per client | Retention arcs, at-risk clients, loyalty signals |
| Service complexity progression | Projects MUSE-level trajectory from raw event history |
| Lifestyle notes + expectation images | Client relationship depth data over time |

**Why it matters:** The Dial is the only engine that sees Ghost Notes data across time — not as individual sessions, but as a continuous arc. The 38-year human intelligence layer calibrates projections from day one, even before a stylist has years of personal data.

**The Dial's three modes, all powered by Ghost Notes history:**

- **REWIND** — full visual timeline of client, stylist, or salon history
- **PROJECTION** — forward projections with confidence scoring
- **DIAL** — scenario planning: set a parameter, projections update in real time

### → SCREEN 4: THE CLIMAX (Checkout)

**What Ghost Notes sends at session close:**

| Payload | Purpose |
|---------|---------|
| `retail_suggestions[]` | Pre-populates checkout queue — zero re-entry by stylist |
| `services_performed[]` | Co-brand product placement context |
| `photo_after_url` | Before/after display in checkout experience |

---

## 10. UX + FRONTEND REQUIREMENTS

### Screen 2 — Persistent Header

- Always visible. Never scrolls away.
- Contains: avatar, name, phone, `visit_count`, `focus_tag`, notes, referral badge indicator
- **Referral badge indicator** (from AFTERBURNER): small flame icon in `#FF6B35` + unacknowledged badge count
- **Tap:** expands badge detail card — "You referred [Name], who attended on [date]"
- **Tap detail card:** calls `POST /api/badges/acknowledge` — dismisses indicator
- Badge card is not a notification. It lives inside the appointment. The moment is intentional.

### Screen 2 — Tab Navigation

- Swipe or tap to navigate between 5 tabs
- Auto-save fires on every tab change — `PATCH /api/sessions/:session_id` — silent, no UI feedback

### Screen 2 — Consultation Tab

- AI follow-up questions: rendered as gray prompt cards above the capture fields
- Tap card → marked as "asked" → response field activates below card
- Nothing mandatory — all prompts are assists, never gates

### Screen 2 — CREATE Tab

- Before/after photo: device camera or photo library
- Upload to CDN (S3 or equivalent)
- Return URL → write to `sessions.photo_before_url` / `sessions.photo_after_url`

### Screen 2 — CARE Tab

- AI-drafted text in editable field
- "Looks good" confirm button (one tap)
- Manual edit available — stylist can rewrite
- Confirm required before Care Card can be sent
- Text passes through SKINZ before display

### Screen 2 — REBOOK Tab

- AI-suggested date (`today + interval_days`) pre-set in date picker
- AI-suggested service pre-filled
- "Book Now" → opens calendar date picker
- Override available for both date and service

### Back Bar Product Modal

- Searchable catalog modal filtered to salon's active back bar products
- Tap to log — no quantity required in Phase 1
- Selected products appear as removable chips in consultation tab

### "Complete Visit" CTA

- Fixed at bottom of Screen 2
- Requires: `services_performed[]` length ≥ 1
- Calls `POST /api/sessions/:session_id/complete`
- On success: transitions to Screen 4 (The Climax)

### Lifestyle Notes

- Text field in INFO tab
- Persistent and client-scoped — not tied to any session
- Visible on every appointment this client ever has
- Auto-saves on blur

### Expectation Images

- Horizontal scroll of thumbnails in INFO tab (or CONSULTATION tab — build decision)
- Tap to expand full view
- Add: device photo library or camera
- Optional caption prompt: "What do you like about this look?"
- Writes to `clients.expectation_images` JSONB field
- Permanent to client relationship — never session-scoped

---

## 11. ASYNC EVENT ARCHITECTURE

All engine dispatches fire via BullMQ (or equivalent job queue) after `POST /api/sessions/:session_id/complete`. These run server-side and do not affect the frontend response time.

```
POST /api/sessions/:session_id/complete
|
+-- Sync (< 1s response to frontend)
|   +-- Lock session record -> session_status = COMPLETE
|   +-- Increment clients.visit_count
|   +-- Return 200 to frontend -> UI transitions to Screen 4
|
+-- Async (BullMQ -- parallel job queue)
    +-- job: dispatch.the_ink
    |     emit 'session.complete' -> { session_id, client_id, care_instructions, stylist_id }
    |
    +-- job: dispatch.empire
    |     emit 'checkout.data.ready' -> { session_id, services_performed[], retail_suggestions[], stylist_id }
    |
    +-- job: dispatch.ramp
    |     emit 'social.brief.ready' -> { session_id, service_type, photo_before_url, photo_after_url, back_bar_products[] }
    |
    +-- job: dispatch.signal
    |     emit 'client.intel.updated' -> { client_id, stylist_id, session_summary }
    |
    +-- job: dispatch.muse
    |     emit 'growth.event' -> { stylist_id, session_id, service_complexity_score }
    |
    +-- job: dispatch.afterburner
    |     emit 'rebook.signal' -> { client_id, stylist_id, rebook_confirmed, visit_count }
    |
    +-- job: dispatch.the_dial
    |     emit 'session.recorded' -> { session_id, full_session_record }
    |
    +-- job: dispatch.screen4
          emit 'checkout.build' -> { retail_suggestions[], services_performed[], photo_after_url }
```

---

## 12. PERFORMANCE RULES + HARD CONSTRAINTS

### Performance

| Endpoint | Requirement |
|----------|-------------|
| `GET /api/sessions/:appointment_id` | **< 800ms** — full Ghost Notes payload |
| AI follow-up question generation | Can defer up to 2s with loading state in consultation tab |
| `POST /api/sessions/:session_id/complete` | **< 1s** response to frontend. All BullMQ jobs are async. |
| `PATCH /api/sessions/:session_id` (auto-save) | Silent. No loading indicator. No toast. No confirmation. Ever. |

### Hard Rules

- **NO mandatory fields** anywhere in Screen 2 **EXCEPT:** `services_performed[]` must have ≥ 1 entry before checkout triggers.

- **`formula_notes` are VERSIONED**  
  Each session creates a new record tied to that `session_id`. **NEVER** overwrite prior session `formula_notes`.

- **`lifestyle_notes` is CLIENT-SCOPED** — not session-scoped  
  Persists forever across all sessions. Updates on any edit, any session.

- **`expectation_images` is CLIENT-SCOPED** — not session-scoped  
  JSONB append-only pattern: never delete, only add. Each image carries `{ url, caption, added_at, session_id }`.

- **All Ghost Notes AI outputs stored in DB UNMODIFIED**  
  SKINZ adaptation = display-only transformation. Original text is the source of truth.

- **Abandoned sessions** (no `checkout_complete` after 24hrs)  
  → auto-mark `session_status = CANCELLED`  
  → **NO** engine dispatches fire  
  → Client record **NOT** updated  
  → `visit_count` **NOT** incremented  

---

## 13. EDGE CASES

| Scenario | Handling |
|----------|----------|
| Walk-in client (no client record) | Create anonymous record. Prompt stylist to add name + phone before session complete. `client_type = NEW_CLIENT`. |
| Stylist hand-off mid-session | Update `stylist_id` on session record. Original stylist retains commission credit per EMPIRE logic. |
| Duplicate client (same phone number) | Detect on client create. Prompt stylist: merge with existing record or confirm as new. |
| Client with no prior formula notes | CARE tab and REBOOK tab operate normally — formula notes are simply empty, no error state. |
| AI call timeout or failure (follow-up questions) | Show empty consultation tab — no error, no placeholder. Stylist captures manually. Session proceeds. |
| AI call timeout (care instructions) | CARE tab shows empty text field — stylist writes manually. Session is not blocked. |
| Session created but app closes before capture | Session remains `IN_PROGRESS`. Re-opening the appointment resumes the same session — no data lost via auto-save. |

---

## 14. SUCCESS CRITERIA — DONE WHEN

Build is complete when **every** item below passes end-to-end:

- Returning client Screen 2 opens showing last service, last formula, and 3 AI follow-up questions — before stylist types a single character
- New client consultation tab shows 5 onboarding questions pre-loaded on first appointment — zero setup by stylist
- "Complete Visit" dispatches all 8 engine events via BullMQ within 2 seconds — nothing blocks the UI, frontend response < 1s
- Retail suggestions logged in CONSULTATION tab appear in Screen 4 checkout automatically — zero re-entry
- Formula notes from Session 1 are visible in Sessions 2, 3, and 10 — versioned, never overwritten
- Lifestyle notes entered in INFO tab persist across all sessions — never reset, always current
- Expectation images added in Session 1 are still visible in Session 5 — client-scoped, never session-scoped
- AFTERBURNER badge (awarded when a referred client attends) is visible in Screen 2 header on the referring client's next appointment — before consultation begins
- The CARE tab AI draft is filtered through SKINZ before display — original text stored unmodified in DB
- Auto-save fires silently on every tab change — no UI feedback, no loading state, no confirmation
- Abandoned session (24hrs, no checkout) → `session_status = CANCELLED`, `visit_count` unchanged, no engine events fire
- Walk-in flow: anonymous record created, name + phone prompt surfaces before session complete is available
- Stylist never navigates away from Screen 2 to complete any Ghost Notes task
- **The stylist never feels like they are doing data entry**

---

## APPENDIX — QUICK REFERENCE

### Engine Dispatch Summary

| Engine | Event Emitted | Key Payload |
|--------|---------------|-------------|
| THE INK (E06) | `session.complete` | `care_instructions`, `services_performed[]` |
| EMPIRE (E02) | `checkout.data.ready` | `services_performed[]`, `retail_suggestions[]` |
| RAMP (E05) | `social.brief.ready` | `photo_before_url`, `photo_after_url`, `back_bar_products[]` |
| SIGNAL (E04) | `client.intel.updated` | `session_summary`, `stylist_id` |
| MUSE (E03) | `growth.event` | `service_complexity_score`, `stylist_id` |
| AFTERBURNER (E07) | `rebook.signal` | `rebook_confirmed`, `visit_count` |
| THE DIAL (E09) | `session.recorded` | full session record |
| SCREEN 4 | `checkout.build` | `retail_suggestions[]`, `services_performed[]` |

### Client Type Classification

```
appointment.save()
  → look up clients.visit_count WHERE id = appointment.client_id
  → visit_count == 0  →  NEW_CLIENT   →  badge + onboarding questions
  → visit_count  > 0  →  RETURNING    →  prior record + AI follow-ups
```

### AI Call Timing

| When | What |
|------|------|
| Appointment creation | Follow-up questions (async, ready before stylist opens appt) |
| CARE tab confirm / session complete | Care instructions (fires at session complete via BullMQ) |
| REBOOK tab open | Rebook interval (on-demand, fires when tab is opened) |

---

**GHOST NOTES — ENGINE 01 · Master Build Reference**  
**SalonX.com · April 2026 · CANONICAL**
