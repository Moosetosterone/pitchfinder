# Decision log

Architecture Decision Records, newest last. Format: context → decision →
consequences. Statuses: Accepted, Superseded, Deferred.

---

## ADR-001 — Directory-first, not club-management-first
**Status:** Accepted · 2026-07

**Context.** The product could have been a Pitchero-style club platform (schedules,
rosters, registration) or a discovery directory. Club-management is a crowded market
with heavy switching costs and per-club sales; discovery is an empty niche because
nobody has solved freshness.

**Decision.** Build the directory. Explicitly exclude practice times, match
schedules, and rosters — link out to clubs for those.

**Consequences.** Smaller surface, faster to complete, no competition with
RugbyXplorer (which matters for union partnerships). The excluded data is also the
fastest-rotting data, so the exclusion *is* the freshness strategy. Revisit only if
unions ask for more.

---

## ADR-002 — Static site, no accounts, no database
**Status:** Accepted · 2026-07

**Context.** The first prototype (Base44) came with auth, a hosted backend, and an
admin UI. But the MVP user takes one anonymous action: find a club, tap a contact.
A login wall on a public directory is fatal, and every backend is an ongoing
operational liability for a volunteer-scale project.

**Decision.** Fully static output. Data in git-tracked YAML. Corrections by email.
No user accounts until the claim-listing feature demonstrably needs them (Phase 4).

**Consequences.** Near-zero hosting cost; survives neglect; git history is the data
audit trail. Trade-off: no self-serve editing — acceptable at 18 clubs, revisit
around a few hundred records or when correction volume exceeds ~weekly.

---

## ADR-003 — Astro over SPA frameworks or a hand-rolled generator
**Status:** Accepted · 2026-07

**Context.** SEO is the distribution strategy (ADR-005), which rules out
client-rendered SPAs — the specific weakness of the Base44 React app. Options:
Astro, Eleventy, Next SSG, or a custom script.

**Decision.** Astro 5 with content collections.

**Consequences.** Zod-validated YAML at build time (malformed data fails the build —
data quality as a compile error); file-based routing matches the one-file-per-club
model; zero JS shipped by default with escape hatches for the one interactive page.
Eleventy would also work; Astro's typed collections tipped it. Custom generator
rejected as undifferentiated maintenance burden.

---

## ADR-004 — Organizations form a graph, not a tree
**Status:** Accepted · 2026-07

**Context.** The intuitive model is USA Rugby → unions → clubs, strictly nested.
Reality: college rugby splits between USA Rugby/CRAA and NCR; a club's youth side
can sit under an SBRO while its senior side sits under a GU; conferences cross
geography; affiliations churn annually.

**Decision.** `affiliations` (clubs) and `parents` (organizations) are arrays.
Hierarchy views are presentations computed from the graph, never the storage model.

**Consequences.** Browse pages stay simple to render while the data stays truthful.
Hard-coding one hierarchy is the observed failure mode of every prior rugby
directory; this is the structural fix.

---

## ADR-005 — SEO as the distribution strategy
**Status:** Accepted · 2026-07

**Context.** No marketing budget. The target user starts at a search engine typing
"youth rugby near Fredericksburg." Most club websites are neglected enough to
outrank.

**Decision.** Every club and org gets a crawlable static page with meaningful
title/description and SportsOrganization JSON-LD. Club pages must never move behind
client-side rendering. Sitemap + real domain before any promotion.

**Consequences.** Thousands of long-tail location pages are the growth engine — and
the partnership pitch to unions ("we're already where families search"). Constrains
future features: anything interactive must progressively enhance static HTML.

---

## ADR-006 — Verification as schema, not aspiration
**Status:** Accepted · 2026-07

**Context.** Rugby directories die from staleness, not absence. A directory that is
80% stale is worse than none: users learn to distrust it and never return. The
tournament tracker spreadsheet proved a working countermeasure: last-verified dates,
source URLs, official-overrides-directory priority, and "verify" language instead of
inference.

**Decision.** `lastVerified` and `sources` are required fields on every record.
`geocodingStatus` and `activityStatus` grade confidence explicitly. Unconfirmed
facts are flagged in `notes`, never stated as facts. Editing data without updating
provenance is a broken commit by convention.

**Consequences.** Honesty is visible product surface (the verify stamp), the pitch
to RVA, and the moat — the data is copyable, the maintenance loop is not. Cost:
every record demands periodic human attention, which is why regional completeness
(ADR-008) caps scope.

*Mechanism evolved by ADR-013: the single `lastVerified` date became an evidence list,
and operating status was split from verification confidence. The principle — verification
as schema, not aspiration — stands.*

---

## ADR-007 — Editions separate recurring identity from yearly instances
**Status:** Accepted (design) · 2026-07 — implementation in Phase 2

**Context.** The Base44 Tournament entity held a single startDate/endDate, so each
new year would overwrite the last — erasing history. The tracker spreadsheet
independently split "Tournament Directory" from "Editions & Dates," and the data
proved the need: Carolina Ruggerfest with past-2026 and confirmed-2027 rows;
Frostbite's youth divisions present in 2026, gone from the 2027 page; Portugal
running spring and autumn editions.

**Decision.** Tournaments are identity records; TournamentEditions carry dates,
venue, fees, registration, and divisions. Divisions attach to editions because they
change year to year. A tournament's "next dates" are a projection from editions.

**Consequences.** Annual updates append rather than overwrite; the directory
accumulates institutional memory (itself a differentiator). Slightly more complex
model — the reason it waits for Phase 2 rather than complicating the club MVP.

---

## ADR-008 — Region-complete before national-broad
**Status:** Accepted · 2026-07

**Context.** A directory missing a third of clubs teaches users not to trust it.
100% of Virginia is useful; 40% of America is not. Virginia offers existing
relationships (Rugby Virginia, club contacts) to close the last mile.

**Decision.** Launch only when a region is complete and verified. Expand one region
at a time, each meeting the same bar. National coverage is an outcome, not a phase.

**Consequences.** Slower geographic growth, but every launched region is genuinely
useful on day one — and each region can bring a union partner, which is the
sustainable maintenance model. Also keeps World Rugby / international ambitions
honestly parked: every federation multiplies the freshness problem.

---

## ADR-009 — Fresh repo; Base44 prototype retired as research
**Status:** Accepted · 2026-07

**Context.** The Base44 app had real value (entities, scrape/review pipeline, admin
UI) but three mismatches with the MVP: auth-walled by default, client-rendered
(fails ADR-005), and platform-coupled hosting. The MVP needs almost none of its
machinery.

**Decision.** Build the directory from scratch on ADR-002/003. Carry forward the
*designs*: taxonomy vocabularies, the edition concept (ADR-007), the
source→observation→review pipeline (future Phase 4 automation), and the 16
researched tournaments plus converted seed data.

**Consequences.** No platform lock-in; a codebase sized to the actual product. The
pipeline design waits until scale justifies automation — at 18 clubs, a human with
a checklist beats a review queue.

---

## ADR-010 — Stripe colors are identity, not data
**Status:** Accepted · 2026-07

**Context.** Most seeded clubs have no usable logo. Cards need scannable visual
identity; waiting for 18 volunteer clubs to supply logos would block launch.

**Decision.** Each club carries a two-color `stripe` (rugby sock hoops) used on
cards and detail heroes. Current values are inferred placeholders, documented as
unverified; corrections replace them with real club colors. Logos become `logoUrl`
when the first real file arrives.

**Consequences.** Distinctive look independent of logo availability, and a
low-stakes first correction to ask of each club ("what are your colors?") — a
deliberate engagement hook.

---

## ADR-011 — Free directory; revenue (if ever) from club-side tools only
**Status:** Deferred · 2026-07

**Context.** Explored monetization honestly: ~2,500–3,500 US rugby organizations is
a modest market. The directory's value *is* its coverage; paywalling it would
destroy the reason it exists. Plausible revenue: claimed-listing tools and a
lead-routing inbox for clubs, event promotion, ecosystem sponsors.

**Decision.** Defer all monetization until after Phase 3. Directory access is free
permanently. First conversations with unions make no revenue claims beyond: "free
for players and clubs; if it ever costs money, it'll be optional tools for clubs,
never the directory."

**Consequences.** Keeps the RVA conversation clean and the incentive structure
honest. Accepts that this may remain a community asset with modest income rather
than a venture-scale business — which fits the builder and the mission.

---

## ADR-012 — Humans first: a volunteer edits a record in five minutes
**Status:** Accepted · 2026-07

**Context.** The maintenance loop (ADR-006) is the moat, and it runs on humans —
volunteers, club admins, and a solo maintainer editing YAML in git. Git is already
intimidating. If the data format adds its own barrier — nesting, tooling, tribal
knowledge — the correction loop stalls and the moat drains.

**Decision.** A contributor must be able to read and correctly edit any record in under
five minutes with nothing but a text editor. One file per club, plain YAML,
human-readable enum values, comments in the schema, verbatim over clever. Every new
field must pass this five-minute test; a shape that fails it is rejected even when it is
more "correct."

**Consequences.** Constrains the data model toward flat, legible YAML over deep
structure. The `sources` and `verification` shapes are the standing tension point — the
most complex part of the model — which is why they are kept shallow and carry inline
schema comments (ADR-014). Trades some normalization for approachability, deliberately, because
contributors are the scarce resource, not disk or elegance.

---

## ADR-013 — Verification is evidence; operating status is separate from confidence
**Status:** Accepted · 2026-07 · evolves ADR-006

**Context.** The seed model carried a single `lastVerified` date and an `activityStatus`
enum (Active / InactiveVerify / Defunct) that fused operating status with confidence.
Both broke on contact with real RVA data. "Last verified today" overstated confidence
for records merely transcribed from a directory on the seed date. And real cases needed
states the enums could not express: an active club we had not confirmed; a live club
with a dead link (Alexandria's 2019 Facebook page); a first-hand correction with no
public URL (Summit Academy VA, confirmed by a maintainer whose child plays there). The
underlying error: editing a record and verifying a club are different acts.

**Decision.**
- **Split the axes.** `activityStatus` is operating status only (Active / Inactive /
  Historical). Verification confidence is tracked separately.
- **Model verification as an evidence list** (`verifications[]`), not a date. Each entry
  records who says it / how they know / when + confidence + evidence. The shown status
  (Verified / Needs review / Unverified) is *derived* from the strongest entry, never
  stored — so it cannot drift from its evidence.
- **`listingReviewedAt`** records when the record was last audited, distinct from any
  verification. `lastVerified` is now legacy, slated for removal.
- Full rules and vocabulary in `verification.md`.

**Consequences.** Users see *why* we believe each listing, not a bare stamp — provenance
becomes visible product surface. First-hand founder knowledge is a legitimate, attributed
source rather than a hidden edit. Cost: the model's most complex structure, held in check
by ADR-012.

*Mechanism refined by ADR-014: the single `verifications[]` list (with status derived
from per-entry confidence) was split into distinct `sources` and `verification` shapes —
evidence versus editorial conclusion. This split — operating status separate from
verification — stands.*

---

## ADR-014 — Sources and verification are distinct: evidence vs editorial conclusion
**Status:** Accepted · 2026-07 · refines ADR-013

**Context.** ADR-013 modeled verification as one `verifications[]` list of evidence
entries, with status derived from a per-entry confidence grade. Working the RVA data
showed the list fused two different things: the *evidence* (which exists whether or not
anyone has reviewed it, and accumulates over time) and the *editorial judgment* about that
evidence. Fusing them loses information — when a source later changes you cannot see what a
past verification actually rested on, and a challenged listing cannot cleanly show "here is
the decision, and here is exactly the evidence behind it."

**Decision.** Split them.
- **`sources[]`** — evidence. Each: `id`, `type`, `url?`, `observedAt?`, `lastActivity?`,
  `note?`. A source is a place you could learn about the club; it exists independent of
  review and is never silently dropped.
- **`verification`** — one editorial conclusion: `status` (Verified / NeedsReview /
  Unverified / ConflictingEvidence), `method?`, `performedBy?`, `approvedBy?` (ADR-016),
  `verifiedAt`, `note?`, and `evidence: [source ids]` that *references* sources rather
  than duplicating them.
- Status is set editorially, not derived. Operating status (`activityStatus`) stays
  separate (ADR-013). Prior verifications live in git history, so the record carries one
  current `verification`, not a growing log.

**Consequences.** A verification always shows exactly which sources supported it; sources
survive when a page changes; stale sources (a dormant Facebook page) are retained but
simply not cited as evidence. Removed the derived-confidence machinery and the legacy
`lastVerified` field. Stays legible (ADR-012): two shallow lists a volunteer can read.
Supersedes ADR-013's *mechanism*; its operating-vs-verification split stands.

---

## ADR-015 — A directory built on an evidence-backed knowledge base
**Status:** Accepted · 2026-07 · complements ADR-001

**Context.** The system increasingly models claims, evidence, provenance, and editorial
review — more than a directory's "where are they?" That raised whether to amend ADR-001
(directory-first). But an ADR preserves why a choice was correct *at the time*, and
ADR-001 is still correct: it protects the product from sprawling into a CRM, a
league-management platform, a social network, or a scheduling app. The knowledge-base
nature is not a reversal of that discipline — it is *how* the directory is built.

**Decision.** Leave ADR-001 unchanged. State the deeper philosophy separately: although
the public product presents as a **directory**, the underlying system is a curated,
**evidence-backed knowledge base** — every published fact traceable to its supporting
evidence. The user experiences a directory; the data model is a knowledge base; search is
the experience layer over both.

**Consequences.** Preserves ADR-001's scope discipline while naming the engineering
ambition that makes the data hard to copy (the ADR-006 moat). A litmus test for future
features: does it serve evidence, provenance, and traceability (fits), or does it turn
Pitchfinder into a management platform (does not) — regardless of the knowledge-base
framing.

---

## ADR-016 — Verification actors: performed vs approved, by process identity not by AI
**Status:** Accepted · 2026-07 · refines ADR-014

**Context.** Verification first recorded a single `verifiedBy`. Two distinct acts hide in
that field: *examining the evidence* and *accepting the record for publication*.
Attributing a conclusion to `Nick Moose` when the maintainer/assistant reviewed an
official source — and Nick only later accepts it — overstates his role. Attributing it to
the assisting AI (`claude`) is worse: it makes the durable record depend on the tool that
helped, not on the editorial process that owns the conclusion.

**Decision.**
- Split `verifiedBy` into **`performedBy`** (who examined the evidence and reached the
  conclusion) and **`approvedBy`** (who accepted it for publication — set *only* on a real
  personal acceptance). Add **`method`** (how: PersonalObservation, OfficialSourceReview,
  SourceReview, DirectContact, DirectoryImport).
- Actor ids are kebab-case slugs: a **person** (`nick-moose`) named only when they did the
  act; a **process** identity (`pitchfinder-editorial`) for editorial work done under
  Pitchfinder's process.
- **Never** record the assisting AI. Research help is not authorship of the conclusion.

**Consequences.** Attribution matches what actually happened: Summit is
`performedBy: nick-moose` (firsthand); Alexandria is `performedBy: pitchfinder-editorial`
with *no* approver until a person accepts it. The record survives changes in tooling.
Slightly more ceremony per verification — justified because provenance of the *conclusion*,
not just the evidence, is the product's core claim.
