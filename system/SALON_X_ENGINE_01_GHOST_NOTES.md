# SALON X — ENGINE 01

## GHOST NOTES

**Consultation Intelligence Engine — Deep Dive**

**Document Type:** Full Engine Deep Dive + Cross-Engine Interaction Map — Developer Reference  
**Status:** CANONICAL — April 2026 · Includes Engine 09 (THE DIAL)

**See also:** [SALON X — THE LIVING SYSTEM](./SALON_X_THE_LIVING_SYSTEM.md) (Neural Fabric, Pulse, emergent intelligences, three laws) · [Project folder & file structure](./SalonX_FolderStructure.md) · [Developer update note — April 2026](./SALON_X_DEVELOPER_UPDATE_NOTE.md).

---

## SECTION 1: IDENTITY

### The Name

In music, ghost notes are the barely-heard beats between the main strokes. A skilled drummer plays them soft — not silent, not loud. They never carry the melody. But take them out and the groove collapses. They are the invisible layer that gives rhythm its soul.

Ghost Notes in Salon X is the same architecture. It is the intelligence that lives beneath every appointment — not visible to the client, not felt as a feature, but present in every interaction. It is why the client feels known before they say a word. It is why the stylist never has to ask the same question twice. It is why the conversation picks up exactly where it left off.

Remove Ghost Notes and the platform becomes scheduling software. With Ghost Notes, it becomes the OS for the most important creative relationship in the salon industry.

### The Core Function

Ghost Notes is the origin engine. It is the single source of truth for every piece of intelligence in the Salon X system. Every other engine — without exception — either receives its data directly from Ghost Notes or draws from the client record that Ghost Notes continuously builds.

It is not a form. It is not a CRM. It is not a note-taking tool. It is a living, compounding intelligence layer that captures what matters, in the flow of work, and makes the entire platform smarter with every session.

### The Design Constraint

- Capture happens inside the workflow — never outside it
- No stylist ever feels like they are doing admin
- Every captured data point serves the Tribe — stylist, client, or salon
- Speed is sacred — no step adds friction to the appointment
- The intelligence compounds: each visit makes the next one better
- Ghost Notes never evaluates the stylist — it witnesses them

### What Ghost Notes Captures

**Client Intelligence**

- Full visit history — every service, every date, every stylist
- Formula archive — versioned formula notes per session. Never overwritten. The client's color history lives here.
- Service record — what was requested, what was performed, any variations
- Product history — back bar products used + retail products suggested and purchased
- Lifestyle notes — the real intelligence. Hair routine at home, styling time, job, activities, anything that shapes what the hair must do.
- Expectation images — photos the client or stylist saved. The vision board for this relationship.
- Care notes — post-visit aftercare intelligence, per session
- Referral record — who they referred, when, badge status

**Session Intelligence**

- Services requested (client's words) + services performed (stylist's record)
- Before/after photos — the visual record of the transformation
- Back bar products used — logged from the product catalog by tap
- Retail suggestions — what the stylist recommended to take home
- AI-generated follow-up questions — contextual, not generic. Based on last visit data.
- AI-drafted care instructions — generated from services + products, confirmed by stylist
- Rebook signal — confirmed or not, with AI-suggested interval and service

---

## SECTION 2: THE 5-STAGE PIPELINE

Ghost Notes operates as a 5-stage pipeline from appointment creation to session close. Each stage is discrete. Each stage feeds the next. Each stage also feeds downstream engines simultaneously.

### Stage 1 — Appointment Creation

The moment an appointment is created — in Screen 1 or Screen 3 — Ghost Notes classifies the client.

- Reads `clients.visit_count` for the client attached to the appointment
- `visit_count = 0` → `client_type = NEW_CLIENT` → new client badge appears on appointment card in Screen 1
- `visit_count > 0` → `client_type = RETURNING_CLIENT` → full prior record queued for Screen 2 load
- For returning clients: Ghost Notes sends a request to the Claude API with last session data to generate AI follow-up questions — ready before the stylist opens the appointment

### Stage 2 — Pre-Arrival Intelligence Surface

When the stylist taps the appointment in Screen 1, Screen 2 opens pre-loaded. Nothing is blank. Nothing requires setup.

- **NEW CLIENT:** 5 onboarding questions pre-loaded in consultation tab. Salon-customizable via SKINZ.
- **RETURNING CLIENT:** last service, last formula, last visit date, product history, lifestyle notes, expectation images, and AI follow-up questions all surface before the stylist says a word.
- The stylist's first move is a conversation — not a form

### Stage 3 — At-Chair Consultation Capture

Screen 2 is the capture zone. 5 tabs. Everything the stylist needs to do lives here. They never leave this screen during the appointment.

- **INFO TAB** — client basics. Pre-populated. Stylist edits only if something changed.
- **CONSULTATION TAB** — core Ghost Notes capture. Service requested, service performed, formula notes, back bar products, retail suggestions. AI follow-up questions display as tappable prompts.
- **CREATE TAB** — before/after photos. Device camera or library. Stored to CDN. URLs written to session record.
- **CARE TAB** — AI drafts care instructions from services + products. Stylist confirms or edits. Becomes the fuel for THE INK.
- **REBOOK TAB** — AI suggests return interval + service. One tap to book. Writes `rebook_confirmed` to session.
- Auto-save fires on every tab change. No manual save. No save button. No loading indicator.

### Stage 4 — Intelligence Compilation

When the stylist taps **Complete Visit**, Ghost Notes compiles the full session and dispatches structured data to all downstream engines asynchronously. This does not block the stylist's workflow. It all happens server-side via job queue.

The session record is locked. The client record is updated. Eight engine events are emitted. The stylist is already moving to the next client.

### Stage 5 — Rebook + Close → Screen 4

- Rebook confirmation written to session record
- `visit_count` incremented on `clients` table
- Checkout auto-builds from session data — services + retail suggestions populate Screen 4 (The Climax) without any re-entry
- Screen 4 activates: care packages, co-brand product placement, RAMP post trigger, monetized referral links, Care Card send

---

## SECTION 3: HOW GHOST NOTES INTERACTS WITH EVERY ENGINE

Ghost Notes is the only engine that feeds all other engines. Every engine downstream either receives a direct data payload from Ghost Notes at session close, or reads from the client record that Ghost Notes continuously builds. The interactions below represent the complete cross-engine dependency map as of April 2026 — including Engine 09 (The Dial).

### E02 — EMPIRE (Commission Engine)

Ghost Notes feeds EMPIRE everything EMPIRE needs to calculate commissions. EMPIRE never asks the stylist for data manually — it reads directly from the session record.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | EMPIRE | `services_performed[]` → service commission calculation |
| GHOST NOTES | → | EMPIRE | `retail_suggestions[]` confirmed at checkout → retail commission calculation |
| GHOST NOTES | → | EMPIRE | `session_date` + `stylist_id` → period commission tallies (daily/weekly/monthly) |

**Critical:** EMPIRE's dual view (warm stylist language vs. precise manager stats) is powered entirely by Ghost Notes data. No Ghost Notes session data = no EMPIRE output.

### E03 — MUSE (Growth Path Engine)

Every session Ghost Notes closes is a potential growth event for MUSE. MUSE does not watch a stylist evaluate themselves — it watches what they actually do, session by session, and witnesses the arc.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | MUSE | `services_performed[]` + service complexity → growth event dispatched. MUSE assesses against the Tribe's cultural progression matrix. |
| GHOST NOTES | → | MUSE | session consistency data — how regularly the stylist is performing at each complexity level |
| GHOST NOTES | → | MUSE | `client_type = NEW_CLIENT` flag → MUSE notes new client acquisition pattern |

MUSE never uses a predetermined path. The Tribe's cultural bond shapes what progression means. Ghost Notes provides the raw behavioral record. MUSE interprets it.

### E04 — SIGNAL (Nudge Engine)

SIGNAL's intelligence source is Ghost Notes. Every nudge SIGNAL delivers — to a stylist or a manager — is grounded in real session data that Ghost Notes captured. SIGNAL is the voice. Ghost Notes is the information.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | SIGNAL | Updated client record → SIGNAL recalibrates nudge logic for that stylist/client pair |
| GHOST NOTES | → | SIGNAL | KPI data from session (service count, retail ratio) → powers SIGNAL's warm stylist view and precise manager view |
| GHOST NOTES | → | SIGNAL | `rebook_confirmed` status → SIGNAL monitors retention patterns and nudges when intervals are breaking |

### E05 — RAMP (Social + Commerce Engine)

RAMP cannot post without Ghost Notes. The entire social post brief — caption, photos, brand tags, service reference — is assembled from what Ghost Notes captured during the session.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | RAMP | `photo_before_url` + `photo_after_url` from CREATE tab → RAMP's primary visual content |
| GHOST NOTES | → | RAMP | `services_performed[]` → post caption generation. The service type shapes the AI-written caption. |
| GHOST NOTES | → | RAMP | `back_bar_products[]` → brand tags auto-populated. Every product that touched the client's hair is tagged. |
| GHOST NOTES | → | RAMP | session brief assembled at session close → RAMP receives it as a structured payload, ready for one-touch posting |

### E06 — THE INK (Care Card Engine)

The Care Card is built entirely from Ghost Notes. THE INK formats, styles, and delivers it. But every word of care intelligence inside it came from the consultation Ghost Notes captured.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | THE INK | `care_instructions` (AI-drafted, stylist-confirmed) → THE INK's primary content payload |
| GHOST NOTES | → | THE INK | `services_performed[]` → THE INK references what was done so care instructions are service-specific |
| GHOST NOTES | → | THE INK | `back_bar_products[]` + `retail_suggestions[]` → THE INK includes product references in care language |

THE INK then passes through SKINZ for tone adaptation before delivery. The intelligence originates in Ghost Notes. SKINZ shapes the voice. THE INK delivers.

### E07 — AFTERBURNER (Referral + Appreciation Engine)

AFTERBURNER's triggers are all rooted in what Ghost Notes recorded. The referral cycle begins with the quality of the experience. Ghost Notes is the record of that experience.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | AFTERBURNER | `rebook_confirmed = true` → AFTERBURNER receives a satisfaction signal. High-rebook clients are prime referral candidates. |
| GHOST NOTES | → | AFTERBURNER | session close event → AFTERBURNER checks referral eligibility for this client |
| AFTERBURNER | → | GHOST NOTES | `badge_awarded` event → writes back to client record. Badge visible in Screen 2 header at next appointment. **← REVERSE FEED.** |

**Note the reverse feed:** AFTERBURNER writes back to Ghost Notes when a badge is awarded. This is the only engine that pushes data back into the client record after session close. The badge must be visible on Screen 2 at the start of the next appointment — before the stylist says a word.

### E08 — SKINZ (Cultural Morphing Engine)

SKINZ does not receive data from Ghost Notes in a linear pipeline sense. It wraps Ghost Notes outputs. Every AI-generated string that Ghost Notes produces — follow-up questions, care instruction drafts, rebook suggestions — passes through SKINZ for tone adaptation before it is displayed.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | SKINZ | AI follow-up questions → SKINZ adapts tone per salon culture before displaying in consultation tab |
| GHOST NOTES | → | SKINZ | AI care instruction drafts → SKINZ adapts language before stylist sees them in CARE tab |
| GHOST NOTES | → | SKINZ | Rebook suggestion copy → SKINZ adapts before displaying in REBOOK tab |

Original AI text from Ghost Notes is always stored in the database untouched. SKINZ adaptation is display-only and non-destructive.

### E09 — THE DIAL (Predictive Intelligence Engine)

The Dial is Ghost Notes' largest consumer. Every session record Ghost Notes creates is a data point that The Dial reads to build its historical arcs and forward projections. Ghost Notes is the Dial's entire source of truth for what actually happened — service by service, client by client, visit by visit.

| FROM | → | TO ENGINE | WHAT IS PASSED |
|------|---|-----------|----------------|
| GHOST NOTES | → | THE DIAL | Every session record written → adds to historical dataset. The Dial's Rewind mode is built from this. |
| GHOST NOTES | → | THE DIAL | Formula archive per client → The Dial can show a stylist the full evolution of their technique over time |
| GHOST NOTES | → | THE DIAL | Rebook patterns per client → The Dial detects retention arcs, at-risk clients, loyalty signals |
| GHOST NOTES | → | THE DIAL | Service complexity progression → The Dial projects MUSE-level trajectory from Ghost Notes raw event history |
| GHOST NOTES | → | THE DIAL | Lifestyle notes + expectation images → The Dial can surface client relationship depth over time |

The Dial is the only engine that sees Ghost Notes data across time — not as individual sessions, but as a continuous arc. The 38-year human intelligence layer is the calibration baseline that makes the projections accurate from day one, even before a stylist has years of personal data.

---

## SECTION 4: SCREEN ARCHITECTURE

Ghost Notes lives primarily in Screen 2 (the Client Screen). It also has read hooks into Screen 1 (badge flag) and write hooks out to Screen 4 (checkout auto-build). Understanding which screen each Ghost Notes function lives in is essential for the developer.

| SCREEN | LOCATION | GHOST NOTES ROLE |
|--------|----------|------------------|
| Screen 1 | Appointment card | Displays `client_type` badge (NEW flag) on appointment tile. Stylist sees it at a glance before tapping in. |
| Screen 2 — Header | Persistent (never scrolls away) | Client avatar, name, phone, `visit_count`, `focus_tag`, notes, referral badge indicator. Always visible. |
| Screen 2 — INFO tab | Tab 1 | Pre-populated client basics. Lifestyle notes field. Expectation images gallery. Stylist edits if needed. |
| Screen 2 — CONSULTATION tab | Tab 2 | Core capture zone. AI follow-up questions as tappable prompts. Services requested/performed, formula notes, back bar products, retail suggestions. |
| Screen 2 — CREATE tab | Tab 3 | Before/after photo capture. Camera or library. Written to session record as URLs. |
| Screen 2 — CARE tab | Tab 4 | AI-drafted care instructions displayed in editable field. Stylist confirms or edits. Feeds THE INK. |
| Screen 2 — REBOOK tab | Tab 5 | AI-suggested interval + service pre-filled. One-tap to calendar. Writes `rebook_confirmed`. |
| Screen 3 | Calendar | Appointment creation point. Ghost Notes classification fires here when appointment is saved. |
| Screen 4 | The Climax (checkout) | Receives `retail_suggestions[]` and session data from Ghost Notes at checkout trigger. Auto-builds checkout without stylist re-entry. |

---

## SECTION 5: THE AI LAYER

Ghost Notes makes three distinct AI calls — all via the Claude API. Each call has a specific input, a specific output format, and a specific moment in the workflow where it fires. The AI is always in direct relation to the creator's presence: it observes their data, and feeds intelligence back in language they can use immediately.

### AI Call 1 — Follow-Up Question Generation

- **Fires at:** appointment creation for `RETURNING_CLIENT`
- **Input:** last service type, days since last visit, formula notes, client notes
- **Output:** 3 contextual follow-up questions as JSON array of strings
- **Display:** consultation tab — tappable prompt cards above capture fields
- **Example output:** `['How has your color held up since your last balayage?', 'Has your routine changed at all?', 'Are you still thinking about going lighter?']`
- **Mandatory?** No. Everything is an assist, never a gate.

### AI Call 2 — Care Instruction Generation

- **Fires at:** session complete (after stylist taps Complete Visit)
- **Input:** `services_performed[]`, `back_bar_products[]`, client notes, stylist formula notes
- **Output:** 2–4 care instruction sentences in plain, warm language. Plain text.
- **Display:** CARE tab — editable text field with 'Looks good' confirm button
- **Mandatory?** Stylist must confirm or edit before care card can be sent. Confirmation is one tap.
- **SKINZ** wraps this output before display — tone adapts to salon culture

### AI Call 3 — Rebook Interval Suggestion

- **Fires at:** rebook tab open during appointment
- **Input:** `service_type`, client visit history (prior intervals), seasonal context
- **Output:** `{ interval_days: INT, suggested_service: STRING }`
- **Display:** REBOOK tab — pre-filled suggestion. Stylist can override.
- Baseline intervals by service type (color: 42–56d, cut: 28–42d) are refined by the client's actual return history

### AI Design Rule

The AI in Ghost Notes never speaks directly to the client. It speaks to the stylist — in the form of drafts, suggestions, and prompts that the stylist confirms, edits, or dismisses. The stylist is always the author. The AI is the research assistant.

---

## SECTION 6: SUCCESS CRITERIA

Ghost Notes is operating correctly when **ALL** of the following are true:

- A returning client's Screen 2 opens showing their last service, last formula, and 3 AI follow-up questions — before the stylist has typed a single character
- A new client's consultation tab shows onboarding questions pre-loaded on first appointment — no setup by stylist required
- Tapping **Complete Visit** triggers commission data to EMPIRE, social brief to RAMP, care instructions to THE INK, and rebook signal to AFTERBURNER — all within 2 seconds, none blocking the UI
- Retail suggestions logged in the CONSULTATION tab appear in Screen 4 checkout automatically — zero re-entry
- Formula notes from Session 1 are visible in Session 2, Session 3, Session 10 — versioned and never overwritten
- Lifestyle notes entered in the INFO tab persist across all sessions — never reset, always current
- A badge awarded by AFTERBURNER is visible in the Screen 2 header on the referring client's next appointment — before consultation begins
- The stylist never navigates away from Screen 2 to complete any task in the Ghost Notes pipeline
- The stylist never feels like they are doing data entry

---

**GHOST NOTES — ENGINE 01**  
*The intelligence that exists before the stylist speaks.*

**SalonX.com · April 2026 · CANONICAL**
