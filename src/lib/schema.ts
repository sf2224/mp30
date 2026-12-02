import { z } from "zod";

export const MEDIA_TYPES = ["online", "radio", "tv", "investigative"] as const;
export const COVERAGE = ["regional", "national"] as const;
export const PUBLICATION = ["draft", "published", "hidden", "archived"] as const;
export const MAP_STATUS = ["active", "inactive", "pending_review", "unknown"] as const;
export const MEMBERSHIP_STATUS = ["included", "not_selected", "not_assessed", "unknown", "pending"] as const;
export const LEVELS = ["high", "medium", "low", "not_assessed", "not_applicable"] as const;
export const WAVE_STATUS = ["planned", "monitoring", "preparing", "published", "archived"] as const;
export const ROLES = ["administrator", "editor", "reviewer"] as const;

const url = z.string().url().nullable();

export const MediaSchema = z.object({
  id: z.string().regex(/^m-[a-z0-9-]+$/),
  sourceId: z.number().int().nullable(),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: z.string().min(1).max(160),
  alternativeNames: z.array(z.string()).default([]),
  description: z.string().nullable(),
  websiteUrl: url,
  logo: z.string().nullable(),
  cover: z.string().nullable().default(null),
  mediaType: z.enum(MEDIA_TYPES),
  coverage: z.enum(COVERAGE).nullable(),
  primaryRegionId: z.string().nullable(),
  locality: z.string().nullable(),
  foundedYear: z.number().int().min(1800).max(2100).nullable(),
  editorialPolicyUrl: url.default(null),
  ownershipInfoUrl: url.default(null),
  contactsUrl: url.default(null),
  advertisingPolicyUrl: url.default(null),
  correctionsPolicyUrl: url.default(null),
  publicSocialLinks: z.array(z.object({ network: z.string(), url: z.string().url() })).default([]),
  sourceUrl: url,
  sourceAddedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  publicationStatus: z.enum(PUBLICATION),
  mapStatus: z.enum(MAP_STATUS),
});
export type Media = z.infer<typeof MediaSchema>;

export const RegionSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  shortName: z.string(),
  sourceLabel: z.string(),
  locative: z.string(),
  svgRegionId: z.string(),
  sortOrder: z.number(),
});
export type Region = z.infer<typeof RegionSchema>;

export const WaveSchema = z.object({
  id: z.string(),
  number: z.number().int(),
  title: z.string(),
  periodLabel: z.string(),
  year: z.number().int(),
  periodStart: z.string().nullable(),
  periodEnd: z.string().nullable(),
  publishedAt: z.string().nullable(),
  publishedAtPrecision: z.enum(["day", "month"]).nullable(),
  officialCount: z.number().int().nullable(),
  methodologyVersionId: z.string().nullable(),
  status: z.enum(WAVE_STATUS),
  sourceUrl: z.string().url().nullable(),
  notes: z.string().nullable(),
  /** Other IMI publications about this wave: calls for applications, progress, methodology. */
  materials: z.array(z.object({
    date: z.string().nullable(),
    title: z.string(),
    url: z.string().url(),
    kind: z.enum(["call", "progress", "method", "news"]),
  })).default([]),
});
export type Wave = z.infer<typeof WaveSchema>;
export const WavesFileSchema = z.object({ currentWaveId: z.string(), waves: z.array(WaveSchema) });

export const MembershipSchema = z.object({
  id: z.string(),
  mediaId: z.string(),
  waveId: z.string(),
  projectType: z.enum(["recommended_map", "white_list"]),
  status: z.enum(MEMBERSHIP_STATUS),
  assessmentId: z.string().nullable().default(null),
  sourceReference: z.string().nullable(),
  confirmedAt: z.string().nullable(),
  confirmedBy: z.string().nullable(),
  publicNote: z.string().nullable().default(null),
  verification: z.enum(["confirmed", "unverified"]).default("confirmed"),
});
export type Membership = z.infer<typeof MembershipSchema>;

export const AssessmentSchema = z.object({
  id: z.string(),
  mediaId: z.string(),
  waveId: z.string(),
  methodologyVersionId: z.string().nullable(),
  transparency: z.enum(LEVELS),
  standards: z.enum(LEVELS),
  ethics: z.enum(LEVELS),
  indicators: z.array(z.object({ group: z.enum(["transparency", "standards", "ethics"]), key: z.string(), label: z.string(), level: z.enum(LEVELS) })).default([]),
  assessedAt: z.string().nullable(),
  approvalStatus: z.enum(["draft", "in_review", "approved"]),
  approvedAt: z.string().nullable(),
  sourceReference: z.string().nullable(),
});
export type Assessment = z.infer<typeof AssessmentSchema>;

export const WhiteListFileSchema = z.object({
  period: z.object({ id: z.string(), label: z.string(), publishedAt: z.string(), sourceUrl: z.string().url(), count: z.number() }),
  media: z.array(z.object({ id: z.string(), name: z.string(), domain: z.string().nullable(), domainVerified: z.boolean(), mapMediaId: z.string().nullable() })),
});
export type WhiteListFile = z.infer<typeof WhiteListFileSchema>;

export type MediaType = (typeof MEDIA_TYPES)[number];
export type Coverage = (typeof COVERAGE)[number];
export type Level = (typeof LEVELS)[number];
export type MembershipStatus = (typeof MEMBERSHIP_STATUS)[number];
