import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// A single piece of verification evidence. Verification is treated as evidence,
// not a yes/no flag: each entry answers WHO says the club is real/active, HOW they
// know, WHEN they confirmed it, and how much weight it carries. Entries accumulate
// (a governing-body listing, then a personal verification, later a club-admin claim).
const verificationEntry = z.object({
  sourceType: z.enum([
    'PersonalVerification', // a named person with direct knowledge of the club
    'GoverningBody',        // e.g. a Rugby Virginia directory listing
    'OfficialWebsite',      // the club's or school's own site
    'OfficialFacebook',     // the club's own social page
    'TournamentResults',    // match / tournament records
    'ClubAdministrator',    // the club claimed / confirmed its own listing
  ]),
  verifier: z.string().optional(),   // who says it's true — a person's name or an organisation
  relationship: z                    // how the verifier knows (mainly Personal/ClubAdministrator)
    .enum(['Coach', 'DirectParticipant', 'Parent', 'ClubFounder', 'ClubAdministrator', 'Maintainer'])
    .optional(),
  verifiedAt: z.string(),            // when this was confirmed
  confidence: z.enum(['High', 'Medium', 'Low']).optional(),
  evidence: z.string().optional(),   // short description, e.g. "Fall 2026 registration page"
  note: z.string().optional(),
  url: z.string().url().optional(),  // optional supporting link for this specific evidence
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
    // The evidence behind this listing. Shown on the public page so users can see WHY
    // we believe a club is real/active rather than trusting Pitchfinder blindly. The
    // overall status ("Verified" / "Needs review" / "Unverified") is derived from the
    // strongest current entry — see src/pages/clubs/[slug].astro.
    verifications: z.array(verificationEntry).default([]),
    // Legacy single-date field, superseded by listingReviewedAt + verifications.
    // Retained (required) until a cleanup pass removes it; not read by any page.
    lastVerified: z.string(),
    sources: z.array(z.string().url()),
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
