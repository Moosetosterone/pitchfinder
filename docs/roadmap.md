# Roadmap

Scope discipline is the strategy: each phase has an exit criterion, and we do not
start the next phase until it's met. Dates are deliberately absent; sequence is the
commitment.

## Phase 0 — Virginia MVP (current)

Ship the complete RVA directory.

- [x] 18 RVA clubs seeded from rugbyva.org with sources and verified dates
- [x] Search, level filters, geolocation distance sort
- [x] Club pages with contacts, JSON-LD, verify stamps; browse-by-union tree
- [ ] Real domain, sitemap, robots.txt; real corrections inbox
- [ ] Corrections pass on flagged records (Battlefield, Western Suburbs,
      Winchester, Chelsea Academy, Holy Family)
- [ ] Real club stripe colors; first logos

**Exit criterion:** every RVA club record verified within the last 30 days, zero
"verify" flags outstanding, site live on its own domain.

## Phase 1 — RVA partnership

- Demo to Rugby Virginia; run the escalating asks in PITCH.md
  (corrections → link → club-admin contacts → tournament conversation)
- `npm run verify` link-checker + staleness report (90-day threshold)
- Add Spotsylvania Rugby when appropriate (coordinate with RVA)
- Static map view of Virginia clubs (build-time SVG, no tile-server dependency)

**Exit criterion:** RVA links to us or formally blesses the data, and at least three
club admins have corrected or confirmed their own listings.

## Phase 2 — Tournament layer

Port the tournament/edition model proven in the tracker spreadsheet and Base44
prototype: recurring event identity separated from yearly editions, divisions per
edition, date-confidence grading, official-overrides-directory sourcing.

- `src/data/tournaments/` + `src/data/editions/` collections
- Event pages cross-linked with host clubs (the club↔event link no one else has)
- Seed from the 16 researched tournaments; Virginia events first-class

**Exit criterion:** every upcoming Virginia youth tournament listed with a
confirmed-official or listed-secondary confidence grade.

## Phase 3 — Second region

Repeat the Virginia playbook where we have relationships or data leverage
(Maryland/Capital GU territory is the natural neighbor). The test of the phase is
whether the playbook survives contact with a region we know less well.

**Exit criterion:** second region complete and partner-blessed with no changes to
the core architecture.

## Phase 4 — Freshness at scale (only if Phases 1–3 prove demand)

- Claim-your-listing flow (this is the first feature that requires accounts —
  see decisions.md ADR-002 before building)
- Semi-automated verification: scheduled source checks with human review,
  descending from the Base44 scrape-pipeline design
- Revenue experiments per the earlier analysis (club lead inbox, featured events),
  never touching directory access

## Explicit non-goals

Schedules and rosters; native mobile apps; user accounts before Phase 4; national
coverage before regional completeness; monetization before trust.
