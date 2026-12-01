// Validates every data file and writes the public data used by the build.
// Only explicitly public fields and records leave this step. Demo data is merged only when DEMO=1.
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { MediaSchema, RegionSchema, WavesFileSchema, MembershipSchema, AssessmentSchema, WhiteListFileSchema } from "../../src/lib/schema.ts";
import { z } from "zod";
import { roundLogos } from "./round-logos.mjs";

const ROOT = new URL("../../", import.meta.url).pathname;
const DEMO = process.env.DEMO === "1";
const read = async (p) => JSON.parse(await readFile(join(ROOT, p), "utf8"));
const fail = (msg) => { console.error("Data validation failed:\n" + msg); process.exit(1); };
const parse = (schema, data, name) => {
  const r = schema.safeParse(data);
  if (!r.success) fail(`${name}: ${r.error.issues.slice(0, 8).map((i) => `${i.path.join(".")}: ${i.message}`).join("\n")}`);
  return r.data;
};

const config = await read("data/config.json");
const regions = parse(z.array(RegionSchema), await read("data/regions.json"), "regions.json");
const wavesFile = parse(WavesFileSchema, await read("data/waves.json"), "waves.json");
const media = parse(z.array(MediaSchema), await read("data/media.json"), "media.json");
let memberships = parse(z.array(MembershipSchema), await read("data/memberships.json"), "memberships.json");
let assessments = parse(z.array(AssessmentSchema), await read("data/assessments.json"), "assessments.json");
const whitelist = parse(WhiteListFileSchema, await read("data/whitelist.json"), "whitelist.json");
const methodology = await read("data/methodology.json");

// Integrity
const ids = new Set(), slugs = new Set();
for (const m of media) {
  if (ids.has(m.id)) fail("duplicate id " + m.id);
  if (slugs.has(m.slug)) fail("duplicate slug " + m.slug);
  ids.add(m.id); slugs.add(m.slug);
  if (m.primaryRegionId && !regions.find((r) => r.id === m.primaryRegionId)) fail(`unknown region ${m.primaryRegionId} in ${m.id}`);
}
const waveIds = new Set(wavesFile.waves.map((w) => w.id));
if (!waveIds.has(wavesFile.currentWaveId)) fail("currentWaveId not found");
const uniq = new Set();
for (const ms of memberships) {
  const k = `${ms.mediaId}|${ms.waveId}|${ms.projectType}`;
  if (uniq.has(k)) fail("duplicate membership " + k);
  uniq.add(k);
  if (!ids.has(ms.mediaId) || !waveIds.has(ms.waveId)) fail("dangling membership " + ms.id);
}

if (DEMO) {
  const dm = parse(z.array(MembershipSchema), await read("data/demo/memberships.json"), "demo/memberships.json");
  const da = parse(z.array(AssessmentSchema), await read("data/demo/assessments.json"), "demo/assessments.json");
  const have = new Set(memberships.map((m) => `${m.mediaId}|${m.waveId}|${m.projectType}`));
  memberships = memberships.concat(dm.filter((m) => !have.has(`${m.mediaId}|${m.waveId}|${m.projectType}`)));
  const haveA = new Set(assessments.map((a) => `${a.mediaId}|${a.waveId}`));
  assessments = assessments.concat(da.filter((a) => !haveA.has(`${a.mediaId}|${a.waveId}`)));
}

// Public visibility: published media on the current map; historical profiles only if IMI allows it
const isPublic = (m) => m.publicationStatus === "published" && (m.mapStatus === "active" || config.historicalProfilesPublic);
const pub = media.filter(isPublic);
const pubIds = new Set(pub.map((m) => m.id));
const approved = assessments.filter((a) => a.approvalStatus === "approved" && pubIds.has(a.mediaId));
const current = wavesFile.currentWaveId;
const assessmentOf = new Map(approved.filter((a) => a.waveId === current).map((a) => [a.mediaId, a]));
const wlByMedia = new Map(whitelist.media.filter((w) => w.mapMediaId).map((w) => [w.mapMediaId, w]));
const PUBLIC_FIELDS = ["id", "slug", "name", "alternativeNames", "description", "websiteUrl", "logo", "cover", "mediaType", "coverage", "primaryRegionId", "locality", "foundedYear", "editorialPolicyUrl", "ownershipInfoUrl", "contactsUrl", "advertisingPolicyUrl", "correctionsPolicyUrl", "publicSocialLinks", "sourceAddedAt", "updatedAt", "mapStatus"];
const round = await roundLogos(ROOT, pub.map((m) => m.logo));
const pick = (m) => ({ ...Object.fromEntries(PUBLIC_FIELDS.map((k) => [k, m[k]])), logo: m.logo ? round.get(m.logo) ?? m.logo : null });

const site = {
  generatedAt: new Date().toISOString(),
  demo: DEMO,
  config: { whiteListUrl: config.whiteListUrl, whiteListResultsUrl: config.whiteListResultsUrl, imiUrl: config.imiUrl, detectorUrl: config.detectorUrl, legacyMapUrl: config.legacyMapUrl, reportEmail: config.reportEmail, copyrightYear: config.copyrightYear, applications: config.applications, onlineStandardsThreshold: config.onlineStandardsThreshold, whiteListThreshold: config.whiteListThreshold, whiteListLayerEnabled: config.whiteListLayerEnabled, levels: config.levels },
  regions, waves: wavesFile.waves, currentWaveId: current, methodology,
  media: pub.map(pick),
  memberships: memberships.filter((m) => pubIds.has(m.mediaId)).map(({ id, mediaId, waveId, projectType, status, sourceReference, confirmedAt, publicNote, verification }) => ({ id, mediaId, waveId, projectType, status, sourceReference, confirmedAt, publicNote, verification })),
  assessments: approved,
  whitelist,
  whiteListMediaIds: [...wlByMedia.keys()].filter((id) => pubIds.has(id)),
};

await mkdir(join(ROOT, "src/generated"), { recursive: true });
await writeFile(join(ROOT, "src/generated/site.json"), JSON.stringify(site));

// Per-media JSON for the profile drawer on /map
await rm(join(ROOT, "public/data"), { recursive: true, force: true });
await mkdir(join(ROOT, "public/data/media"), { recursive: true });
for (const m of site.media) {
  await writeFile(join(ROOT, "public/data/media", m.slug + ".json"), JSON.stringify({
    media: m,
    memberships: site.memberships.filter((x) => x.mediaId === m.id),
    assessment: assessmentOf.get(m.id) || null,
    whiteList: wlByMedia.has(m.id),
  }));
}
console.log(`prepare-data: ${site.media.length} public media, ${site.memberships.length} memberships, ${site.assessments.length} approved assessments${DEMO ? " (DEMO)" : ""}`);
