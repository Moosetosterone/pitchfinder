# Verification

Verification is Pitchfinder's defining feature. A rugby directory dies from staleness,
not absence — so every record carries not just facts but the **evidence** behind them:
who says a club is real and active, how they know, when they checked, and how much that
is worth. The public page shows this, so a seeker never has to trust us blindly.

This document defines what "verified" means and how evidence is recorded. The schema is
`verificationEntry` in `src/content.config.ts`; the rendering is in
`src/pages/clubs/[slug].astro`.

## Two independent axes

A club has two separate states. Folding them into one enum was a mistake we corrected
(ADR-013).

- **Operating status** (`activityStatus`) — *is the club running?* `Active`, `Inactive`,
  `Historical`. A fact about the club.
- **Verification status** (derived) — *how sure are we?* `Verified`, `Needs review`,
  `Unverified`. A fact about our *evidence*.

So a club can be **Active + Unverified** (listed by the union; nobody has confirmed it
lately) or **Inactive + Verified** (we confirmed it folded). Both are honest states the
old single-enum model could not express.

## Verification is evidence, not a flag

Each club holds a `verifications` list. Every entry answers three questions:

1. **Who says this is true?** — `verifier` (a person or an organization)
2. **How do they know?** — `sourceType`, plus `relationship` for people
3. **When was it confirmed?** — `verifiedAt`

…plus `confidence`, a short `evidence` string, an optional `note`, and an optional
`url`. Evidence **accumulates**: a governing-body listing, later a personal
verification, later a club-administrator claim can all sit on one record. The shown
status is **derived from the strongest current entry** — never stored on its own, so it
cannot drift from the evidence it summarizes.

## Confidence hierarchy

| Confidence | Meaning | Derived status |
|---|---|---|
| **High** | Direct, current knowledge — a named person involved with the club, the club itself, or an official page showing current-season activity | Verified |
| **Medium** | Credible but indirect or slightly dated — a recent tournament result, an official page with no clear current-season signal | Needs review |
| **Low** | Weak or stale — a directory listing (existence only), or an official page/social account with no recent activity | Unverified |
| *(none)* | No evidence recorded yet | Unverified |

Confidence is a **human judgment set per entry**. It is where staleness is encoded: a
Facebook page with no posts since 2019 is Low, even though Facebook is an "official"
channel.

## Source types and what they are worth

| `sourceType` | Typical confidence | Notes |
|---|---|---|
| `PersonalVerification` | High | A named person with direct knowledge. Legitimate and strong — but never anonymous. Record `verifier` and `relationship` (Coach, Parent, ClubFounder, DirectParticipant, Maintainer, ClubAdministrator). |
| `ClubAdministrator` | High | The club confirmed its own listing (Phase 4 claims). Another evidence type, not a trust bypass. |
| `OfficialWebsite` | High–Medium | The club's or school's own site. Confidence drops with staleness; cite the current-season signal, not just the URL. |
| `TournamentResults` | Medium | The club fielded a team recently — a strong signal of activity. |
| `GoverningBody` | Low–Medium | A Rugby Virginia directory listing. Confirms the club is *known*, not that details are current — the RVA directory carried at least two wrong links (Alexandria's dead Facebook page, Summit's cross-linked out-of-state school). Never enough alone to mark Verified. |
| `OfficialFacebook` | Varies | Record the last observed activity in `evidence`. A page dormant since 2019 is Low. |

## Acceptable evidence, by case

- **First-hand knowledge.** Legitimate and often the *strongest* source — but never
  hidden. Record it as `PersonalVerification` with the verifier's name and relationship.
  Example: Summit Academy VA, confirmed by a maintainer whose child plays on the team.
- **Governing-body listings.** Good for existence, weak for detail. Low confidence with
  a note that specifics are unconfirmed.
- **Official sites / registration pages.** Strong when they show current-season activity
  ("Fall 2026 registration"). Cite the specific evidence.
- **Stale sources.** Do not delete them — *demote* them. A dead Facebook page is
  Low-confidence evidence shown alongside stronger evidence (Alexandria: live school
  page High + legacy Facebook page Low). Hiding staleness is the dishonesty we avoid.
- **Club claims.** When listing-claiming ships (Phase 4), a club confirming itself is a
  `ClubAdministrator` entry — evidence, subject to the same visibility as any other.
- **Historical clubs.** A club that has folded is `activityStatus: Historical`, kept for
  the graph and institutional memory, with evidence of when and how it ended. We do not
  delete history.

## What "verified" is *not*

- Not "we edited the record today." Fixing a typo updates `listingReviewedAt`, not
  verification. Reviewing a listing and verifying a club are different acts.
- Not permanent. Confidence decays and `verifiedAt` dates age. (Planned: a staleness
  report that flags entries past a threshold.)
- Not one authority's say-so presented as fact. The evidence is always on the page.

## Open questions

- **`sources` vs `verifications`.** `sources: url[]` predates the evidence model and now
  overlaps it — a `verificationEntry` already carries `url`, `sourceType`, `confidence`,
  and `verifiedAt`. Whether to merge them (structured sources *are* verifications) is an
  open decision; see roadmap.
- **`ConflictingEvidence`.** Two high-confidence entries that disagree should derive a
  distinct status; not yet implemented.
- **Per-source `lastActivity`.** Currently folded into the `evidence` string; may become
  a first-class field.
