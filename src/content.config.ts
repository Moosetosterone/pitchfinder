import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Sources and verification are DISTINCT concepts (ADR-014).
//
// A *source* is evidence — a place you could learn something about the club. It exists
// whether or not anyone has reviewed it (a Facebook page is a source even if we've never
// checked it). A *verification* is an editorial conclusion — what an editor decided after
// reviewing one or more sources — and it *references* sources by id rather than
// duplicating them, so a later verification can cite exactly what evidence supported it.
const source = z.object({
  id: z.string(),          // short local id, referenced by verification.evidence
  type: z.enum([
    'RugbyVirginia', 'USARugby', 'RugbyXplorer', 'GoverningBody',
    'OfficialWebsite', 'OfficialFacebook', 'Instagram',
    'EmailFromClub', 'ClubAdministrator', 'PersonalObservation',
    'TournamentRegistration', 'TournamentResults', 'NewsArticle',
  ]),
  url: z.string().url().optional(),
  observedAt: z.string().optional(),   // when we last looked at this source
  lastActivity: z.string().optional(), // for pages/socials: date of the most recent activity seen
  note: z.string().optional(),
});

const verification = z.object({
  status: z.enum(['Verified', 'NeedsReview', 'Unverified', 'ConflictingEvidence']),
  // How the conclusion was reached. PascalCase to match the other enums; the actor fields
  // below are kebab-case slugs (like `affiliations`), identifying WHO, not an enum.
  method: z
    .enum(['PersonalObservation', 'OfficialSourceReview', 'SourceReview', 'DirectContact', 'DirectoryImport'])
    .optional(),
  // performedBy = the actor who examined the evidence and reached the conclusion.
  // approvedBy = the person who accepted the record for publication — set ONLY when a
  // human personally reviewed and accepted it (distinct from who performed the review).
  // Use a process id (e.g. pitchfinder-editorial) for editorial work, never a specific AI.
  performedBy: z.string().optional(),
  approvedBy: z.string().optional(),
  verifiedAt: z.string(),
  evidence: z.array(z.string()).default([]), // source ids that supported it
  note: z.string().optional(),
});

const clubs = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/data/clubs' }),
  schema: z.object({
    name: z.string(),
    shortName: z.string().optional(),
    levels: z.array(z.enum(['Youth', 'MiddleSchool', 'HighSchool', 'College', 'SeniorClub', 'Masters'])),
    formats: z.array(z.string()).optional(),
    city: z.string(),
    region: z.string(),
    country: z.string().default('USA'),
    latitude: z.number().optional(),
    longitude: z.number().optional(),
    geocodingStatus: z.enum(['Resolved', 'Approximate', 'Unresolved']).default('Unresolved'),
    websiteUrl: z.string().url().optional(),
    socialUrls: z.array(z.string().url()).optional(),
    contactEmail: z.string().optional(),
    affiliations: z.array(z.string()),
    stripe: z.array(z.string()).length(2).optional(),
    // Operating status ONLY — is the club running? Confidence lives separately in
    // `verifications` (see verification.md). A club can be Active+Unverified or
    // Inactive+Verified; never fold the two ideas into one enum.
    activityStatus: z.enum(['Active', 'Inactive', 'Historical']).default('Active'),
    // When we last audited the record (looked at it) — distinct from verifying the club.
    listingReviewedAt: z.string().optional(),
    // Evidence we could learn about this club from — leads, official pages, socials,
    // observations. Exists independently of whether anyone has reviewed it.
    sources: z.array(source).default([]),
    // The editorial conclusion after reviewing sources. Optional: a club may have
    // sources logged before anyone has reviewed them. References sources by id.
    verification: verification.optional(),
    notes: z.string().optional(),
  }),
});

const organizations = defineCollection({
  loader: glob({ pattern: '**/*.yaml', base: './src/data/organizations' }),
  schema: z.object({
    name: z.string(),
    shortName: z.string().optional(),
    organizationType: z.string(),
    parents: z.array(z.string()).default([]),
    websiteUrl: z.string().url().optional(),
    contactEmail: z.string().optional(),
    description: z.string().optional(),
    lastVerified: z.string(),
    sources: z.array(z.string().url()),
  }),
});

export const collections = { clubs, organizations };
