# Data model

## Principles

1. **Identity vs. instance.** Recurring things (clubs, tournaments) get one stable
   record; time-bound facts (a tournament's 2027 running) get edition records.
   Annual updates must never erase history.
2. **Graph, not tree.** Affiliation is an array. American rugby's real structure —
   USA Rugby vs. NCR, SBROs, GUs, conferences — cannot be modeled as a strict
   hierarchy without lying.
3. **Provenance is data.** `lastVerified`, `sources`, and `geocodingStatus` are
   required or defaulted fields, not metadata bolted on later.
4. **Verbatim over normalized** for authoritative text (eligibility wording, fee
   text). Normalize into enums only for filterable facets.
5. **Say "verify" rather than guess.** Unconfirmed facts go in `notes` with a
   verify flag. An honest gap beats a confident error.

## Entities (current)

### Club — `src/data/clubs/<slug>.yaml`

| Field | Type | Notes |
|---|---|---|
| `name`, `shortName?` | string | |
| `levels` | enum[] | Youth, MiddleSchool, HighSchool, College, SeniorClub, Masters — array because clubs span levels; primary discovery facet |
| `formats?` | string[] | XVs/Sevens/Tens/Touch/Tag/Flag vocabulary shared with future tournament layer |
| `city`, `region`, `country` | string | |
| `latitude?`, `longitude?`, `geocodingStatus` | number, enum | Resolved / Approximate / Unresolved. Town centers are Approximate until a home pitch is confirmed |
| `websiteUrl?`, `socialUrls?` | url | Social is first-class — for many small clubs Facebook *is* the web presence |
| `contactEmail?` | string | Only contacts already published by the union/club for this purpose |
| `affiliations` | slug[] | References organization files; the graph edge |
| `stripe?` | hex[2] | Card/hero accent colors. **Placeholder until confirmed** — visual identity, not verified data |
| `activityStatus` | enum | Active / InactiveVerify / Defunct. Never mark Defunct without host confirmation (tracker convention) |
| `lastVerified`, `sources` | date, url[] | Updated together, every edit |
| `notes?` | string | Verify flags and context |

### Organization — `src/data/organizations/<slug>.yaml`

`name`, `organizationType` (NationalGoverningBody, StateBasedRugbyOrganization,
GeographicUnion, NationalCompetitionBody, CollegeConference, …), `parents[]`
(graph again — an org can sit under multiple bodies), `websiteUrl`, `contactEmail`,
`description`, `lastVerified`, `sources`.

## Entities (Phase 2 — designed, not yet built)

Ported from the tracker spreadsheet and Base44 schemas:

- **Tournament** — recurring event identity: name, slug, host club link
  (`hostClubSlug?` — the club↔event cross-link), location, website, contacts,
  provenance. No dates.
- **TournamentEdition** — one running: `editionLabel` ("2027", "2026 Autumn"),
  dates, venue, `calendarStatus`, **`dateConfidence`**
  (ConfirmedOfficial / ListedSecondary / Unconfirmed — official pages override
  directories), registration info, `entryFeeText` verbatim, sources.
- **Division (per edition)** — format, verbatim `ageLabel`, `standardizedAgeGroups[]`
  (U8–U20, Senior, Masters, Open), sex, contact level. Divisions attach to editions
  because they demonstrably change year to year (Frostbite is the proof case).

## Deferred fields

`claimStatus`/`claimedBy` (Phase 4 accounts), `logoUrl` (add when the first real
logo lands), richer address fields (when geocoding moves beyond town centers).
