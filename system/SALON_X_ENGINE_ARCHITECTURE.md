# SALON X — ENGINE ARCHITECTURE

**Complete Interconnectivity Map**  
**+ Gap Analysis + The 9th Engine**

**Status:** CANONICAL ARCHITECTURE REVIEW — April 2026  
**Scope:** All 8 current engines + gap analysis + 9th engine proposal

**See also:** [SALON X — THE LIVING SYSTEM](./SALON_X_THE_LIVING_SYSTEM.md) (neural map, Neural Fabric, Pulse, emergent intelligences, three laws) · [Project folder & file structure](./SalonX_FolderStructure.md) (Express + Prisma layout, BullMQ, SSE, SQL helpers) · [Developer update note — April 2026](./SALON_X_DEVELOPER_UPDATE_NOTE.md) (SKINZ visual + Brain pulse API).

---

## SECTION 1: THE MASTER FLOW

Salon X has one origin engine, one wrapper engine, and six operational engines. Every engine either receives from the origin, feeds the wrapper, or both. The system compounds with every session — each visit makes every engine smarter.

Read this as a living organism, not a software diagram. These are not integrations. They are biological dependencies.

### The Architecture in One View

| ROLE | ENGINE | TENSE |
|------|--------|-------|
| ORIGIN ENGINE | 01 — GHOST NOTES (Consultation Intelligence) | PRESENT |
| COMMISSION ENGINE | 02 — EMPIRE (Revenue + Dual View) | PRESENT |
| GROWTH ENGINE | 03 — MUSE (Growth Path) | PRESENT |
| NUDGE ENGINE | 04 — SIGNAL (Behavioral Mirrors) | PRESENT |
| COMMERCE ENGINE | 05 — RAMP (Social + Commerce) | PRESENT |
| CARE ENGINE | 06 — THE INK (Care Card) | PRESENT |
| REFERRAL ENGINE | 07 — AFTERBURNER (Referral + Appreciation) | PRESENT |
| WRAPPER ENGINE | 08 — SKINZ (Cultural Morphing) | PRESENT |
| ⚡ PROPOSED | 09 — THE DIAL (Predictive Intelligence) | PAST + FUTURE |

### One engine = one module

Each engine ships as **exactly one backend module**: one folder boundary under **`src/modules/<engine>/`** (Salon X API convention). An alternate layout `src/engines/<engine>/` is equivalent if a fork prefers that name — same files, same rule. **Do not** split one engine across multiple unrelated directories.

Engines talk to each other **through the Neural Fabric** (publish / subscribe) and through **shared infrastructure** (`db`, `ai`, `middleware`, `realtime`). They **do not** reach into another engine's `service.ts` or `queries.ts` as a shortcut. That keeps ownership clear, tests isolated, and makes it possible to extract or replace one engine without rewiring the whole API.

---

## SECTION 2: ENGINE-BY-ENGINE CONNECTIVITY

### ENGINE 01 — GHOST NOTES

**Consultation Intelligence — The Origin Engine.** Every other engine begins here.

**What Feeds Ghost Notes**

- Appointment creation (Screen 1 / Screen 3)
- Stylist capture: services, formula, products, photos, care notes (Screen 2)
- Claude API: AI-generated follow-up questions, care instructions, rebook intervals

**What Ghost Notes Feeds**

| FROM | → | TO | PAYLOAD |
|------|---|----|---------|
| GHOST NOTES | → | THE INK | Care instructions → Care Card generation |
| GHOST NOTES | → | EMPIRE | Services performed + retail suggested → commission calc + checkout auto-build |
| GHOST NOTES | → | RAMP | Session brief + before/after photos + brand products → social post assembly |
| GHOST NOTES | → | SIGNAL | New client intelligence → nudge recalibration |
| GHOST NOTES | → | MUSE | Service event + complexity → growth path assessment trigger |
| GHOST NOTES | → | AFTERBURNER | Rebook confirmation + visit signal → referral eligibility check |
| GHOST NOTES | → | SKINZ | All AI-generated language → tone adaptation before display |
| GHOST NOTES | → | Screen 4 | Retail suggestions → checkout queue + co-brand placement |
| GHOST NOTES | → | THE DIAL | Every session written to historical dataset → powers all projections |

---

### ENGINE 02 — EMPIRE

**Commission Engine — Revenue intelligence in dual view: warm for stylists, precise for managers.**

**What Feeds Empire**

- GHOST NOTES: services performed + retail suggested at session close
- AFTERBURNER: referral revenue attribution (2-tier)
- RAMP: retail attribution when social post drives a product purchase via referral link

**What Empire Feeds**

| FROM | → | TO | PAYLOAD |
|------|---|----|---------|
| EMPIRE | → | SIGNAL | KPI metrics → warm stylist view + precise manager view |
| EMPIRE | → | MUSE | Revenue + performance data → growth path context |
| EMPIRE | → | NEXUS | Financial scores per stylist/salon → compounding network score |
| EMPIRE | → | THE DIAL | Full revenue history → financial trajectory projection |

---

### ENGINE 03 — MUSE

**Growth Path Engine — Witnesses creators. Never evaluates. The Tribe defines the path.**

**What Feeds Muse**

- GHOST NOTES: service events, complexity, consistency
- EMPIRE: revenue + retail performance data
- SIGNAL: behavioral engagement patterns
- The Tribe: cultural bond shapes the progression matrix — not predetermined

**What Muse Feeds**

| FROM | → | TO | PAYLOAD |
|------|---|----|---------|
| MUSE | → | SIGNAL | Level arrival event → 'You've arrived' nudge to stylist |
| MUSE | → | NEXUS | Growth score per stylist → compounds upward into network score |
| MUSE | → | AFTERBURNER | Level-up moment → celebration trigger + referral eligibility signal |
| MUSE | → | RAMP | Level arrival = cultural moment → optional social post prompt (Phase 2) |
| MUSE | → | THE DIAL | Growth event history → career trajectory projection |

---

### ENGINE 04 — SIGNAL

**Nudge Engine — Mirrors not notifications. Stylists see warmth. Managers see precision.**

**What Feeds Signal**

- GHOST NOTES: client intel, visit patterns, behavioral data
- EMPIRE: KPI data (revenue, retail %, service count)
- MUSE: growth events, level arrivals
- AFTERBURNER: appreciation events (badge earned, referral converted)

**What Signal Feeds**

| FROM | → | TO | PAYLOAD |
|------|---|----|---------|
| SIGNAL | → | Stylist (direct) | Warm behavioral nudges — KPI mirrors, encouragement, momentum cues |
| SIGNAL | → | Manager (direct) | Precise stats — EMPIRE view surfaced through SIGNAL's interface layer |
| SIGNAL | → | MUSE | Engagement + behavioral patterns feed back to growth path |
| SIGNAL | → | THE DIAL | Behavioral history → engagement trajectory + plateau detection |

---

### ENGINE 05 — RAMP

**Social + Commerce Engine — Full attribution across all 3 posting paths. Stylist credit always intact.**

**What Feeds Ramp**

- GHOST NOTES: session brief + before/after photos + brand products used
- THE INK: Care Card content → shareable as post content (currently implicit — see Gap Analysis)
- MUSE: level arrival event → cultural moment post prompt (Phase 2)

**What Ramp Feeds**

| FROM | → | TO | PAYLOAD |
|------|---|----|---------|
| RAMP | → | Social Platforms | Instagram pre-fill, TikTok (Phase 2), Facebook pre-fill — attribution chain intact |
| RAMP | → | AFTERBURNER | Referral link click/convert data → attribution tracking for 2-tier |
| RAMP | → | EMPIRE | Social-driven retail purchase → revenue attribution to stylist |
| RAMP | → | Client | Copy link → client-as-distribution channel |
| RAMP | → | THE DIAL | Post history + engagement patterns → social ROI projection |

---

### ENGINE 06 — THE INK

**Care Card Engine — Permanent as a tattoo. The post-visit intelligence that keeps the relationship alive.**

**What Feeds The Ink**

- GHOST NOTES: care instructions (AI-generated + stylist-confirmed) + services performed + products used
- SKINZ: tone adaptation of all Care Card language

**What The Ink Feeds**

| FROM | → | TO | PAYLOAD |
|------|---|----|---------|
| THE INK | → | Client (direct) | Care Card delivered post-visit — permanent aftercare record |
| THE INK | → | AFTERBURNER | Care Card delivery = client touchpoint event → referral cycle initiation |
| THE INK | → | RAMP | Care Card = shareable content asset (currently a gap — see Section 3) |
| THE INK | → | THE DIAL | Care delivery history → client retention correlation data |

---

### ENGINE 07 — AFTERBURNER

**Referral + Appreciation Engine — The Tribe grows the Tribe. 2-tier attribution. The badge ritual.**

**What Feeds Afterburner**

- GHOST NOTES: rebook confirmation + visit satisfaction signal
- RAMP: referral link click + conversion data
- MUSE: level-up events → celebration trigger
- THE INK: Care Card delivery → referral cycle initiation signal

**What Afterburner Feeds**

| FROM | → | TO | PAYLOAD |
|------|---|----|---------|
| AFTERBURNER | → | SIGNAL | Appreciation event → warm nudge to stylist ('Your Tribe is growing') |
| AFTERBURNER | → | EMPIRE | Referral revenue → 2-tier commission attribution |
| AFTERBURNER | → | NEXUS | Tribe growth score → network node count compounds upward |
| AFTERBURNER | → | Client (direct) | Badge on Care Card at return visit — stylist thanks personally |
| AFTERBURNER | → | GHOST NOTES | Badge event → written back to client record (currently a gap — see Section 3) |
| AFTERBURNER | → | THE DIAL | Referral patterns → Tribe growth trajectory projection |

---

### ENGINE 08 — SKINZ

**Cultural Morphing Engine — The primary moat. Not a feature. A living identity system.**

SKINZ is architecturally different from all other engines. It does not receive data and output data in a linear flow. It is a **pre-render wrapper** — a tone and identity layer applied to all outbound language across the entire platform before anything is displayed.

**What SKINZ Wraps**

- GHOST NOTES: AI follow-up questions, care instruction drafts, rebook suggestions
- THE INK: all Care Card language
- SIGNAL: all nudge language — both stylist warm view and manager precise view
- MUSE: all growth language ('You've arrived' and all level communications)
- AFTERBURNER: all appreciation + badge language
- Screen 4 (The Climax): Trust Bridge Language — one-click editable per salon/culture

**What SKINZ Preserves**

- Original AI-generated text stored untouched in DB
- Adapted version used for display only — non-destructive
- AI reviews stylist edits to Trust Bridge Language for tone integrity before activating
- SKINZ adapts monthly via refresh pop-ups and behavioral observation — it learns the salon's culture

---

## SECTION 3: GAP ANALYSIS

A complete pass of all 8 engines against each other. The following connections are either explicitly missing from the canonical spec, implicit but unbuilt, or flagged for Phase 2.

| GAP | CONNECTION | IMPACT IF UNBUILT | STATUS |
|-----|------------|-------------------|--------|
| THE INK → RAMP not explicit | THE INK → RAMP | Care Card is a content asset. Shareable post = organic reach + referral. Without this link, RAMP misses a high-trust content source. | CONFIRMED GAP |
| AFTERBURNER → GHOST NOTES not explicit | AFTERBURNER → GHOST NOTES | When a badge is awarded, it must write back to the client record. Stylist needs to see it at the next visit. Without this, the badge ritual loses its personal moment. | CONFIRMED GAP |
| MUSE → RAMP not built | MUSE → RAMP | A stylist's level arrival is a cultural moment. It should trigger an optional 'celebrate publicly' RAMP prompt. Significant morale + organic social signal. | PHASE 2 |
| SKINZ ← behavioral learning not specified | Behavioral → SKINZ | SKINZ adapts monthly via refresh pop-ups — but the spec doesn't define how AI behavioral observation feeds new SKINZ adaptation. Needs a data input spec. | SPEC GAP |
| THE INK → AFTERBURNER not explicit | THE INK → AFTERBURNER | Care Card delivery is the most natural moment to initiate the referral cycle. Without explicit connection, AFTERBURNER may miss the timing. | CONFIRMED GAP |
| RAMP → EMPIRE (social retail attribution) not detailed | RAMP → EMPIRE | When a referral link in a social post drives a product purchase, EMPIRE needs to receive that attribution. Mechanism not fully specified. | SPEC GAP |
| SIGNAL behavioral data → MUSE feedback loop | SIGNAL → MUSE | SIGNAL collects behavioral engagement data. Currently MUSE → SIGNAL is specified. The reverse (SIGNAL → MUSE) is critical for growth path accuracy. | CONFIRMED GAP |

---

## SECTION 4: THE 9TH ENGINE — THE DIAL

### ENGINE 09 — THE DIAL

**Predictive Intelligence Engine**  
The only engine that operates in **PAST + FUTURE** tense.

**The Insight**

Every other engine in the Salon X system operates in present tense. Ghost Notes captures NOW. Empire calculates NOW. Signal nudges NOW. Muse witnesses NOW. RAMP posts NOW. The Ink delivers NOW. Afterburner appreciates NOW.

No engine looks back. No engine looks forward.

**This is the gap.**

The most powerful thing about 38 years of accumulated human intelligence layered with AI is not what it knows about today. It is what it can see in the arc. The pattern. The trajectory. A stylist who has seen tens of thousands of clients across 38 years does not just know what is happening — they know what comes next, because they have seen it happen a thousand times before.

**The Dial** is that intelligence made navigable. Turn it back: see the full arc. Turn it forward: see the projection. Set it right: define the future you want, and The Dial tells you exactly what needs to happen to get there.

### Three Modes

**Mode 1: The Rewind (Past View)**  
A complete visual timeline of everything that has happened — for the client, the stylist, or the salon. Not a report. Not a dashboard. A living arc.

- **Client Rewind:** full visit history, formula evolution, product journey, referral chain, LTV curve
- **Stylist Rewind:** career arc — every service milestone, retail breakthrough, growth level arrival, revenue inflection point. 'Here is every pivot point in your career and what caused it.'
- **Salon Rewind:** the salon's growth story — Tribe expansion, revenue arc, top performers by phase, seasonal patterns, retention curves

**Mode 2: The Projection (Future View)**  
Based on detected patterns — personal data + 38-year industry intelligence layer — The Dial projects forward with high-confidence outputs.

- 'At your current trajectory, you hit Master tier in Q3.'
- 'Your top 3 clients are 6 weeks overdue. That is $X in at-risk revenue.'
- 'Your retail attach rate has grown 3% per month for 4 months. If this continues, you cross the 40% threshold in 6 weeks — the threshold where income becomes structurally different.'
- 'This client's visit interval has shortened 3 sessions in a row. She is primed for a service upgrade conversation.'
- 'Tuesday afternoons are consistently your revenue gap. Last quarter: $X in recoverable missed appointments.'

**Confidence scoring:** every projection carries a confidence score derived from data density. A stylist with 6 months of data gets moderate confidence. A stylist with 3 years of data gets high confidence. The 38-year industry layer provides the floor baseline for any new user from day one.

**Mode 3: The Dial — Scenario Planning**  
The stylist or owner sets a parameter. The Dial recalculates all projections in real time. This is the 'set it right and determine the future' mechanic.

- Dial: 'What if I increase retail attach rate by 10%?' → Revenue projection updates. Timeline to next income tier updates.
- Dial: 'What if I add 3 more color clients per week?' → Commission projection, schedule capacity, MUSE level timeline — all update.
- Dial: 'What if I retain this client for 2 more years?' → LTV projection. Referral chain value. Compounded revenue.
- Dial: 'What if I lose my top 5 clients?' → Revenue impact. Recovery timeline. At-risk client identification.

The Dial does not show the stylist abstract numbers. It shows them the lever and the outcome. It makes the relationship between their behavior and their future completely visible.

### What Feeds The Dial

The Dial is the only engine with no data origination of its own. It is purely a reader and synthesizer of the full accumulated dataset. Every engine feeds it:

| ENGINE | → THE DIAL | DATASET CONTRIBUTED |
|--------|------------|---------------------|
| GHOST NOTES | → | Every session record — the full visit history of every client and every stylist |
| EMPIRE | → | Full financial history — revenue, retail, commission, referral attribution |
| MUSE | → | Growth event history — every milestone, level arrival, plateau, breakthrough |
| SIGNAL | → | Behavioral engagement history — nudge response patterns, KPI trends |
| RAMP | → | Social post history + engagement — what content drove clients, when, from whom |
| THE INK | → | Care Card delivery history — correlation between care and retention |
| AFTERBURNER | → | Full referral chain history — Tribe growth patterns, LTV by referral source |
| 38yr Layer | → | Anthropic/Claude API — 38 years of industry intelligence as the prediction calibration baseline |

### What The Dial Outputs

- Personal Timeline View (stylist-facing): visual arc of career with milestone markers
- Client Journey View (stylist-facing): visual arc of each client relationship
- Salon Arc View (owner-facing): the business story over time
- Projection Panel: forward projections by category (revenue, growth, retention, Tribe size)
- At-Risk Alerts: clients going quiet, stylists plateauing, revenue gaps forming
- Opportunity Signals: 'These 3 clients are primed for upgrade based on their pattern'
- Scenario Output: real-time projection updates as dial parameters are adjusted
- Feeds NEXUS: The Dial's projections compound into NEXUS score projections (what the network score will be in 6 months)

### Where The Dial Lives

- **Stylist:** accessible from their personal dashboard — a tap into their personal timeline + projection
- **Owner:** accessible from EMPIRE view — full salon arc + team projections
- **NEXUS (V2+):** The Dial integrates into NEXUS as the 'time dimension' of the hierarchy mind-map — every node shows not just current score but projected trajectory
- **Launch:** Phase 1 or Phase 2 — Rewind and basic projections are Phase 1 candidates; Scenario Dial is Phase 2

### Why This Is The Moat

No competitor has this. Mindbody, Vagaro, Fresha, Zenoti, Booksy — they are all built for transactions. They record what happened. They never project what will happen. They have no 38-year intelligence layer.

The Dial turns the 38-year human intelligence layer into something a stylist can interact with. It makes the past navigable and the future visible. It is the difference between a stylist who has been in the industry for 2 years and a stylist who has seen 38 years of patterns — compressed into an interface anyone can use.

This is not a reporting tool. It is a **creative confidence engine**.

When a stylist can see their trajectory and set their own dial — they are not just using a platform. They are steering their career. That is the deepest creator sovereignty we can give them.

---

## SECTION 5: UPDATED CANONICAL ENGINE LIST

With the addition of The Dial, the Salon X engine architecture is complete. **9 engines. Three tiers.**

**Tier 1 — Origin**

- **01 — GHOST NOTES:** Consultation Intelligence Engine. All intelligence begins here.

**Tier 2 — Operational Engines**

- **02 — EMPIRE:** Commission Engine. Revenue intelligence. Dual view.
- **03 — MUSE:** Growth Path Engine. Witnesses creators. The Tribe defines the path.
- **04 — SIGNAL:** Nudge Engine. Mirrors not notifications.
- **05 — RAMP:** Social + Commerce Engine. Attribution-intact across all paths.
- **06 — THE INK:** Care Card Engine. Permanent as a tattoo.
- **07 — AFTERBURNER:** Referral + Appreciation Engine. The Tribe grows the Tribe.

**Tier 3 — Intelligence Layer**

- **08 — SKINZ:** Cultural Morphing Engine. The primary moat. Wraps all language.
- **09 — THE DIAL:** Predictive Intelligence Engine. Past + future. The only engine that sees the arc.

---

### THE LOOP

**Love → Creation → Energy → Love**

Every engine is a node in this loop.

**SalonX.com · April 2026 · CANONICAL**
