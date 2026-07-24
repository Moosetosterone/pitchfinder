# Pitchfinder — Claude Code handoff

## What this is
A static club directory for US rugby, piloted on Rugby Virginia (RVA). Astro 5 site,
zero client frameworks, YAML data files as the system of record. The MVP question it
answers: "where can I (or my kid) play rugby near me?"

## Architecture decisions (do not silently change)
- **Static site, no accounts, no database.** Data lives in `src/data/clubs/*.yaml` and
  `src/data/organizations/*.yaml`, validated by zod schemas in `src/content.config.ts`.
  One file per club; the filename is the slug and the URL. This is deliberate: the git
  history *is* the audit trail for data changes.
- **SEO is the distribution strategy.** Every club gets a static page with JSON-LD
  (SportsOrganization). Never move club pages behind client-side rendering.
- **Honesty over completeness.** Every record carries `lastVerified`, `sources`, and
  `geocodingStatus`. If a fact isn't confirmed by an official source, it goes in `notes`
  with a "verify" flag — never state unverified facts as facts.
- **Affiliations are an array** (graph, not tree). A club can sit under multiple bodies.
- **No practice times, schedules, or rosters.** Clubs own that; we link out.

## Data conventions
- `lastVerified`: ISO date, updated any time a human confirms the record against a source.
- `sources`: URLs actually checked, official pages preferred over directories.
- `stripe`: two hex colors used for the card hoop accent and detail hero. These are
  currently *placeholders inferred from club branding* — replace with real club colors
  as they're confirmed. Do not treat them as verified data.
- Coordinates are town centers (`geocodingStatus: Approximate`) until a home pitch is
  confirmed, then switch to `Resolved`.

## Current state (v0.1)
- 18 clubs seeded from https://rugbyva.org/clubs/ (fetched 2026-07-24), 2 organizations.
- Pages: home (search + level filter + geolocation distance sort), club detail,
  browse-by-union tree, org pages, about.
- Build verified: `npm install && npm run build` → 23 pages.

## Known gaps / next tasks (rough priority order)
1. Replace `https://example.com` in `astro.config.mjs` with the real domain; add
   `@astrojs/sitemap` and robots.txt.
2. Replace `corrections@example.com` in `src/pages/about.astro` with a real inbox.
3. Verify the flagged records (see `notes` fields): Battlefield, Western Suburbs,
   Winchester, Chelsea Academy, Holy Family locations/brackets.
4. Confirm real club colors for `stripe`; collect logo files (add `logoUrl` to schema
   when the first real logo lands).
5. Add Spotsylvania Rugby when it's ready to be listed (talk to RVA first).
6. Static map view on the home page (consider a build-time-rendered SVG map of Virginia
   with club dots — avoids a tile-server dependency and keeps the no-JS-framework rule).
7. Tournament layer: port the Tournament/TournamentEdition model from the earlier
   Base44/tracker work as `src/data/tournaments/` + `editions` once RVA is on board.
8. A tiny `npm run verify` script that checks every club URL still resolves (HEAD
   request) and prints records whose lastVerified is older than 90 days.

## Working agreement
Small PRs. Data changes and code changes in separate commits. When editing data files,
always update `lastVerified` and `sources` together.
