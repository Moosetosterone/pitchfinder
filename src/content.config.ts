import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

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
    activityStatus: z.enum(['Active', 'InactiveVerify', 'Defunct']).default('Active'),
    // Verification model. `listingReviewedAt` = when we last audited the record;
    // `verifiedAt` is populated ONLY when a club's current operating status has been
    // confirmed against a sufficiently authoritative source. Reviewing a listing is
    // not the same as verifying a club — do not imply more confidence than we have.
    listingReviewedAt: z.string().optional(),
    verificationStatus: z
      .enum(['Unverified', 'Verified', 'NeedsReview', 'ConflictingEvidence', 'Historical'])
      .optional(),
    verificationSource: z
      .enum(['OfficialWebsite', 'OfficialFacebook', 'GoverningBody', 'DirectContact', 'TournamentResults'])
      .optional(),
    verificationNote: z.string().optional(),
    verifiedAt: z.string().optional(),
    // `lastVerified` is the legacy single-date field, superseded by the model above.
    // Retained (required) until all records are migrated; do not read it as a
    // confirmation of operating status.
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
