# Architecture

## Overview

Pitchfinder is a statically generated website. There is no server, no database, and
no client-side framework. The system of record is a directory of YAML files in git;
the build compiles them into HTML pages; a static host serves them.

```
src/data/*.yaml  ──►  Astro build (zod validation)  ──►  dist/ (static HTML)  ──►  any static host
      ▲                                                        │
      └── humans edit + verify (git history = audit trail) ◄───┘  corrections via email
```

## Components

**Data layer** — `src/data/clubs/*.yaml`, `src/data/organizations/*.yaml`. One file
per entity; the filename is the slug is the URL. Schemas live in
`src/content.config.ts` (Astro content collections + zod). A record that violates the
schema fails the build — data quality is enforced at compile time, not runtime.

**Build layer** — Astro 5, static output only. Pages:

| Route | Source | Purpose |
|---|---|---|
| `/` | `index.astro` | Search, level filters, distance sort |
| `/clubs/[slug]/` | club YAML | Facts, contacts, CTAs, JSON-LD, verification evidence panel |
| `/browse/` | both collections | Governance tree, top-down |
| `/orgs/[slug]/` | org YAML | Union page + affiliated clubs |
| `/about/` | static | Method, corrections path |

**Client JS** — one inline vanilla script on the home page (filter + haversine
distance sort using browser geolocation). Everything else works with JS disabled.
This is a rule, not an accident: club pages must render fully as static HTML.

**Styling** — a single global stylesheet with design tokens (pitch green, chalk,
gold; Archivo display, IBM Plex Mono for data lines). The club-card "hoop stripe"
is the one signature element; everything else stays quiet.

## Why this shape (summary — full rationale in decisions.md)

- **SEO is distribution.** Static per-club pages with JSON-LD are the growth engine;
  a "rugby club in Culpeper VA" page must be crawlable HTML.
- **The maintenance loop is the product.** Git-tracked YAML makes every data change
  reviewable, attributable, and revertible. Provenance is schema, not convention:
  `sources`, `verification`, and `listingReviewedAt` are validated fields
  (see `data-model.md`, `verification.md`).
- **Cost and durability.** A static site costs ~nothing to host and cannot rot from
  an unpatched backend. A volunteer-scale project must survive periods of neglect.

## Operational notes

- Deploy: any static host (Cloudflare Pages / Netlify / GitHub Pages) building from
  the repo. Set the production domain in `astro.config.mjs` first (sitemap and
  canonical URLs depend on it).
- Corrections arrive by email → human verifies against an official source → edits
  YAML, adding a `source` and/or updating the `verification` (who / when / on what
  evidence) in the same commit.
- Planned: `npm run verify` (HEAD-checks every stored URL, reports records older
  than 90 days). Freshness is monitored, not assumed.

## Boundaries with the earlier prototypes

The Base44 app (TRYLINE) and the tournament tracker spreadsheet are upstream
research, not dependencies. Their contributions live on as: the edition concept, the
source/observation/review pipeline design (future Phase 4), the taxonomy vocabularies
(formats, age groups, contact levels), and 16 researched tournaments ready to seed
Phase 2. No code is shared.
