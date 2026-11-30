// Build-time data access. Import from server components only: the full dataset must not reach the client bundle.
import raw from "@/generated/site.json";
import type { Assessment, Coverage, Level, Media, MediaType, Membership, Region, Wave, WhiteListFile } from "./schema";
import { domainOf, normalize, translit } from "./text";

type PublicMedia = Omit<Media, "sourceId" | "sourceUrl" | "createdAt" | "publicationStatus">;
type PublicMembership = Pick<Membership, "id" | "mediaId" | "waveId" | "projectType" | "status" | "sourceReference" | "confirmedAt" | "publicNote" | "verification">;

type Site = {
  generatedAt: string;
  demo: boolean;
  config: {
    whiteListUrl: string; whiteListResultsUrl: string; imiUrl: string; detectorUrl: string; legacyMapUrl: string; reportEmail: string; copyrightYear: number;
    applications: { open: boolean; url: string | null; note: string };
    onlineStandardsThreshold: number; whiteListThreshold: number; whiteListLayerEnabled: boolean;
    levels: { scale: string[]; labels: Record<string, string>; approval: string };
  };
  regions: Region[];
  waves: Wave[];
  currentWaveId: string;
  methodology: { versions: { id: string; version: string; title: string; sourceUrl: string; effectiveFrom: string; approvalStatus: string }[]; detectorMethodologyUrl: string };
  media: PublicMedia[];
  memberships: PublicMembership[];
  assessments: Assessment[];
  whitelist: WhiteListFile;
  whiteListMediaIds: string[];
};

export const site = raw as unknown as Site;
export type { PublicMedia, PublicMembership };

export const regions = [...site.regions].sort((a, b) => a.sortOrder - b.sortOrder);
export const regionById = new Map(regions.map((r) => [r.id, r]));
export const currentWave = site.waves.find((w) => w.id === site.currentWaveId)!;
const wl = new Set(site.whiteListMediaIds);
const assessmentByMedia = new Map(site.assessments.filter((a) => a.waveId === site.currentWaveId).map((a) => [a.mediaId, a]));

export const activeMedia = site.media.filter((m) => m.mapStatus === "active");

/** Compact record shipped to the client for search, filters and cards. */
export type IndexItem = {
  id: string; slug: string; name: string; type: MediaType; coverage: Coverage | null; region: string | null; locality: string | null;
  logo: string | null; site: string | null; domain: string | null; wl: boolean; levels: [Level, Level, Level] | null; added: string | null; q: string;
};

export function toIndexItem(m: PublicMedia): IndexItem {
  const a = assessmentByMedia.get(m.id);
  const region = m.primaryRegionId ? regionById.get(m.primaryRegionId) : undefined;
  const domain = domainOf(m.websiteUrl);
  const hay = [m.name, ...m.alternativeNames, domain ?? "", region?.name ?? "", region?.shortName ?? "", m.locality ?? ""].map(normalize).join(" | ");
  return {
    id: m.id, slug: m.slug, name: m.name, type: m.mediaType, coverage: m.coverage, region: m.primaryRegionId, locality: m.locality,
    logo: m.logo, site: m.websiteUrl, domain, wl: wl.has(m.id), levels: a ? [a.transparency, a.standards, a.ethics] : null, added: m.sourceAddedAt,
    q: hay + " | " + translit(hay),
  };
}

export const mediaIndex: IndexItem[] = activeMedia.map(toIndexItem);

export type WhiteOnlyItem = { id: string; name: string; domain: string | null; q: string };
export const whiteListOnly: WhiteOnlyItem[] = site.whitelist.media
  .filter((w) => !w.mapMediaId || !site.media.find((m) => m.id === w.mapMediaId))
  .map((w) => {
    const hay = [w.name, w.domain ?? ""].map(normalize).join(" | ");
    return { id: w.id, name: w.name, domain: w.domain, q: hay + " | " + translit(hay) };
  });

export function stats() {
  const byRegion = Object.fromEntries(regions.map((r) => [r.id, 0])) as Record<string, number>;
  for (const m of activeMedia) if (m.primaryRegionId) byRegion[m.primaryRegionId] = (byRegion[m.primaryRegionId] ?? 0) + 1;
  return {
    total: activeMedia.length,
    regionsCovered: Object.values(byRegion).filter((n) => n > 0).length,
    byRegion,
    byType: {
      online: activeMedia.filter((m) => m.mediaType === "online").length,
      radio: activeMedia.filter((m) => m.mediaType === "radio").length,
      tv: activeMedia.filter((m) => m.mediaType === "tv").length,
      investigative: activeMedia.filter((m) => m.mediaType === "investigative").length,
    },
    national: activeMedia.filter((m) => m.coverage === "national").length,
    regional: activeMedia.filter((m) => m.coverage === "regional").length,
  };
}

export const getMedia = (slug: string) => site.media.find((m) => m.slug === slug) ?? null;
export const membershipsOf = (id: string) => site.memberships.filter((m) => m.mediaId === id) as Membership[];
export const assessmentOf = (id: string) => assessmentByMedia.get(id) ?? null;
export const isWhiteList = (id: string) => wl.has(id);
