# Verification

Verification is Pitchfinder's defining feature. A rugby directory dies from staleness,
not absence — so every published fact should be traceable to the evidence behind it, and
that evidence should be visible. A seeker never has to trust us blindly.

The schema is `source` and `verification` in `src/content.config.ts`; the rendering is in
`src/pages/clubs/[slug].astro`.

## Two independent axes

A club has two separate states. Folding them into one enum was a mistake we corrected
(ADR-013).

- **Operating status** (`activityStatus`) — *is the club running?* `Active`, `Inactive`,
  `Historical`. A fact about the club.
- **Verification status** (`verification.status`) — *how sure are we?* `Verified`,
  `NeedsReview`, `Unverified`, `ConflictingEvidence`. A fact about our review.

A club can be **Active + Unverified** (listed by the union; nobody has confirmed it
lately) or **Inactive + Verified** (we confirmed it folded). Both are honest states the
old single-enum model could not express.

## Sources and verification are different things (ADR-014)

This is the core distinction.

- A **source** is *evidence* — a place you could learn something about the club. It
  exists whether or not anyone has reviewed it. A Facebook page is a source even if we
  have never opened it. Sources accumulate over time and are never silently dropped.
- A **verification** is an *editorial conclusion* — what an editor decided after reviewing
  one or more sources. It records the status, who reached it, when, and a `note` — and it
  **references sources by id** (`evidence: [rv, school]`) rather than duplicating them.

Why keep them apart: six months from now a club's Facebook page may change, but you must
not lose the fact that your July verification rested on three specific sources. And if
someone challenges a listing, you can show the exact decision *and* the exact evidence
that supported it. (Prior verifications live in git history — the audit trail — so the
record carries a single current `verification`, not a growing log.)

```yaml
sources:
  - id: rv
    type: RugbyVirginia
    url: https://rugbyva.org/clubs/
    observedAt: '2026-07-24'
  - id: school
    type: OfficialWebsite
    url: https://www.actitans.org/spring-sports/rugby-girls/
    observedAt: '2026-07-24'
    note: Girls program listed with Spring 2026 activity.

verification:
  status: Verified
  method: OfficialSourceReview
  performedBy: pitchfinder-editorial   # who examined the evidence
  approvedBy: nick-moose               # who accepted it (only if a person actually did)
  verifiedAt: '2026-07-24'
  evidence: [school]                   # references sources by id, never duplicates them
  note: Confirmed active via the school athletics site.
```

## Who performed it, and who approved it

A verification names its actors and keeps two acts distinct:

- **`performedBy`** — who examined the evidence and reached the conclusion.
- **`approvedBy`** — who accepted the record for publication. Set this *only* when a
  person has personally reviewed and accepted the record. Performing a review and
  approving it for publication are separate acts.
- **`method`** — how it was done: `PersonalObservation`, `OfficialSourceReview`,
  `SourceReview`, `DirectContact`, `DirectoryImport`.

Actor ids are kebab-case slugs, of two kinds:

- **People** — e.g. `nick-moose`. Name a person only when that person actually did the act.
- **Process** — e.g. `pitchfinder-editorial`, for editorial work done under Pitchfinder's
  process (a maintainer or assistant reviewing an official source and preparing the record).

Do **not** record which AI assisted (`claude`, etc.). The published conclusion is an
editorial decision made under Pitchfinder's process; the durable record must not depend on
the tool that helped prepare it. Research assistance is not authorship of the conclusion.

Worked examples:

- **Summit** — `method: PersonalObservation`, `performedBy: nick-moose`. Nick's own
  firsthand knowledge is both the evidence and the act; no separate approval is needed.
- **Alexandria** — `method: OfficialSourceReview`, `performedBy: pitchfinder-editorial`,
  and *no* `approvedBy`: the editorial process reviewed the school site, but no person has
  personally accepted the record yet. `approvedBy: nick-moose` is added only when that
  happens.

## Source types and what they support

| `type` | What it establishes | Enough for `Verified` alone? |
|---|---|---|
| `PersonalObservation` | A named person with direct knowledge saw the club operating | Yes — but never anonymous; name the observer and relationship in `note` |
| `ClubAdministrator` | The club confirmed its own listing (Phase 4 claims) | Yes |
| `OfficialWebsite` | The club/school's own site, ideally showing current-season activity | Yes when current; weaker if undated |
| `EmailFromClub` | Direct correspondence from the club | Yes |
| `TournamentRegistration` / `TournamentResults` | The club is entered in / played a recent event | Usually — strong activity signal |
| `RugbyVirginia` / `USARugby` / `RugbyXplorer` / `GoverningBody` | The club is *known* to a governing body | No — confirms existence, not current detail. The RVA directory carried ≥2 wrong links (Alexandria's dead FB, Summit's cross-linked out-of-state school) |
| `OfficialFacebook` / `Instagram` | A social presence; record `lastActivity` | Only if recently active. Dormant since 2019 → not evidence of an active club |
| `NewsArticle` | Third-party coverage | Depends on recency and specificity |

Record `observedAt` (when we looked) on every source, and `lastActivity` on pages/socials
so staleness is explicit rather than implied.

## Reaching a verification status

The editor weighs the sources and records a conclusion:

- **Verified** — at least one source that establishes *current* operation (see table),
  reviewed recently. Cite it in `evidence`.
- **NeedsReview** — some credible but dated or indirect evidence; worth a human look.
- **Unverified** — only existence-level evidence (a governing-body listing) or nothing
  reviewed yet. This is the honest default for directory-seeded records.
- **ConflictingEvidence** — sources disagree (e.g. an active registration page and a
  member listing marking the club defunct). Say so rather than picking silently.

## Acceptable evidence, by case

- **First-hand knowledge.** Legitimate and often the *strongest* source — but never
  hidden. Log it as a `PersonalObservation` source naming the observer and their
  relationship, and cite it in the verification. Example: Summit Academy VA, verified by
  Nick Moose, parent of a player.
- **Governing-body listings.** Good for existence, weak for detail. `Unverified` with a
  note that specifics are unconfirmed; never `Verified` on their own.
- **Stale sources.** Do not delete them — keep them as sources with `lastActivity` set,
  and simply don't cite them as verification evidence. Alexandria keeps its 2019 Facebook
  page as a dormant source alongside the live school site that actually verifies it.
- **Club claims.** When listing-claiming ships (Phase 4), a club confirming itself is a
  `ClubAdministrator` source and a new verification — evidence, not a trust bypass.
- **Historical clubs.** A club that has folded is `activityStatus: Historical`, kept for
  the graph and institutional memory, with a source documenting when and how it ended.
  We do not delete history.

## What "verified" is *not*

- Not "we edited the record today." Fixing a typo updates `listingReviewedAt`, not the
  verification. Reviewing a listing and verifying a club are different acts.
- Not permanent. `verifiedAt` dates age; a re-review may downgrade the status. (Planned: a
  staleness report that flags aging verifications.)
- Not one authority's say-so shown as fact. The cited sources are always on the page.

## Open questions

- **`ConflictingEvidence` rendering.** The status exists; the detail view for disagreeing
  sources is not specially designed yet.
- **Multiple verifications / editor identities.** Today one current `verification` per
  record, with history in git. If verification volume grows, an explicit editor registry
  (ids → people) and a decision log may be worth first-classing.
- **`sources` and contact fields.** `websiteUrl` / `socialUrls` (contact links shown to
  seekers) can duplicate a source URL. Kept separate deliberately — one is how you *reach*
  the club, the other is evidence we *reviewed* — but the overlap is worth watching.
