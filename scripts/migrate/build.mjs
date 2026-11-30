// Builds data/media.json and the current-wave memberships from a raw source snapshot.
// Idempotent: records are keyed by the stable source id (m-<sourceId>), re-running updates in place,
// never duplicates, and keeps fields edited in the admin (see PRESERVE) untouched.
// Usage: node scripts/migrate/build.mjs <snapshot-dir> [--logos]
import { readFile, writeFile, readdir, mkdir, stat, rm } from "node:fs/promises";
import { join } from "node:path";
import { existsSync } from "node:fs";

const SNAP = process.argv[2] || "../srccache";
const WITH_LOGOS = process.argv.includes("--logos");
const ROOT = new URL("../../", import.meta.url).pathname;
const DATA = join(ROOT, "data");
const now = new Date().toISOString();

const read = async (p) => JSON.parse(await readFile(p, "utf8"));
const unesc = (s) =>
  s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "’").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ")
    .replace(/&laquo;/g, "«").replace(/&raquo;/g, "»").replace(/&ndash;/g, "–").replace(/&mdash;/g, "—").replace(/&rsquo;/g, "’").replace(/&lsquo;/g, "‘").replace(/&ldquo;/g, "“").replace(/&rdquo;/g, "”").replace(/&hellip;/g, "…");
const text = (h) => unesc(h.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|li|h\d)>/gi, "\n").replace(/<[^>]+>/g, "")).replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n\n").trim();

const regions = await read(join(DATA, "regions.json"));
const regionByLabel = new Map(regions.map((r) => [r.sourceLabel, r.id]));
const TYPE = { 28: "online", 29: "radio", 30: "tv", 163: "investigative", 124: "online" };
const SOCIAL = [
  [/^f[ae]cebook$/i, "Facebook"], [/^telegram$/i, "Telegram"], [/^instagram$/i, "Instagram"], [/^youtube$/i, "YouTube"],
  [/^(x|х|twitter|x ?\(twitter\))$/i, "X"], [/^tik ?tok$/i, "TikTok"], [/^threads$/i, "Threads"], [/^linkedin$/i, "LinkedIn"], [/^soundcloud$/i, "SoundCloud"], [/^pinterest$/i, "Pinterest"],
];
const SITE = /^(сайт|веб[ -]?сайт|свйт)$/i;
const SKIP_CONTACT = /^(email|viber|whatsapp)$/i; // personal/phone channels are not published

const report = { generatedAt: now, snapshot: null, issues: [], warnings: [], stats: {} };
const issue = (id, msg) => report.issues.push({ id, msg });
const warn = (id, msg) => report.warnings.push({ id, msg });

const meta = await read(join(SNAP, "_meta.json"));
report.snapshot = meta.collectedAt;
const objects = await read(join(SNAP, "objects.json"));
const home = await readFile(join(SNAP, "home.html"), "utf8");

// Region of every currently listed media, from the public map's region groups
const activeRegion = new Map();
const areaRe = /<g[^>]*?(?:data-tippy-content="([^"]*)"[^>]*?data-ids="([^"]*)"|data-ids="([^"]*)"[^>]*?data-tippy-content="([^"]*)")/g;
for (const m of home.matchAll(areaRe)) {
  const label = unesc(m[1] ?? m[4] ?? "").trim();
  const ids = (m[2] ?? m[3] ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const regionId = regionByLabel.get(label);
  if (!regionId) { issue("region:" + label, `Невідома назва області на джерелі: ${label}`); continue; }
  for (const id of ids) {
    if (activeRegion.has(+id)) issue("dup:" + id, `Медіа ${id} у двох областях на джерелі`);
    activeRegion.set(+id, regionId);
  }
}

// Scope lists from the public filter endpoint
const idsFromList = async (name) => {
  const pages = await read(join(SNAP, "lists", name + ".json"));
  const s = new Set();
  for (const p of pages) for (const m of String(p.html || "").matchAll(/data-media="(\d+)"/g)) s.add(+m[1]);
  return s;
};
const national = await idsFromList("national");
const regional = await idsFromList("regional");
const listedAll = await idsFromList("all");

// Existing records: keep admin edits for these fields
const mediaPath = join(DATA, "media.json");
const existing = existsSync(mediaPath) ? await read(mediaPath) : [];
const byId = new Map(existing.map((m) => [m.id, m]));
const PRESERVE = ["alternativeNames", "editorialPolicyUrl", "ownershipInfoUrl", "contactsUrl", "advertisingPolicyUrl", "correctionsPolicyUrl", "cover", "publicationStatus"];

const logoFiles = existsSync(join(SNAP, "logos")) ? await readdir(join(SNAP, "logos")) : [];
const slugs = new Set();
const out = [];
const logoJobs = [];
for (const o of objects.sort((a, b) => a.id - b.id)) {
  const id = `m-${o.id}`;
  const prof = existsSync(join(SNAP, "profiles", o.id + ".json")) ? await read(join(SNAP, "profiles", o.id + ".json")).catch(() => null) : null;
  const sec = prof?.section || "";
  if (!sec) issue(id, "Профіль на джерелі не отримано");

  const name = unesc(o.title?.rendered || "").replace(/\s+/g, " ").trim();
  let slug = decodeURIComponent(o.slug || "").toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
  if (!slug) { slug = "media-" + o.id; warn(id, "Порожній slug на джерелі, використано media-" + o.id); }
  if (slugs.has(slug)) { warn(id, `Повтор slug «${slug}», додано суфікс`); slug = `${slug}-${o.id}`; }
  slugs.add(slug);

  const typeIds = o.object_type || [];
  const mediaType = TYPE[typeIds[0]] || null;
  if (!mediaType) issue(id, `Невідомий тип медіа: ${JSON.stringify(typeIds)}`);
  if (typeIds[0] === 124) warn(id, "Тип «Інформаційне агентство» зведено до «Інтернет-видання»");

  const desc = {};
  for (const [, k, v] of sec.matchAll(/description__item-title">([^<]+)<\/span>\s*<span class="media-section-description__item-value">([^<]*)</g)) desc[k.trim()] = unesc(v.trim());
  const scopeText = desc["Розмір компанії"];
  let coverage = scopeText === "Національний" ? "national" : scopeText === "Регіональний" ? "regional" : null;
  if (national.has(o.id) && coverage !== "national") warn(id, `Масштаб у профілі «${scopeText}», у фільтрі — національний`);
  if (!coverage) coverage = national.has(o.id) ? "national" : regional.has(o.id) ? "regional" : null;
  const yearRaw = desc["Дата створення"];
  const yearMatch = yearRaw?.match(/(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)/);
  const foundedYear = yearMatch ? +yearMatch[1] : null;
  if (yearRaw && !/^\d{4}$/.test(yearRaw)) warn(id, foundedYear ? `Рік заснування взято з тексту «${yearRaw}» → ${foundedYear}` : `Рік заснування не розпізнано: «${yearRaw}»`);

  const descHtml = sec.match(/<div class="_post-content">([\s\S]*?)<\/div>\s*<\/div>/)?.[1] || "";
  const description = text(descHtml) || null;

  const address = unesc(sec.match(/location__item-value">([^<]*)</)?.[1] || "").trim();
  const parts = address.split(",").map((s) => s.trim()).filter((s) => s && !/^UA\d+/.test(s));
  const addrRegion = regionByLabel.get(parts[0]) || (parts[0] === "м. Київ" || parts[0] === "Київ" ? "kyivska" : null);
  const locality = parts.length >= 3 ? parts[2].replace(/^(м\.|смт|с\.|селище)\s*/, "") : null;

  let websiteUrl = null;
  const social = [];
  for (const [, title, value] of sec.matchAll(/contacts__item-title">([^<]+)<\/span>[\s\S]*?contacts__item-value">([^<]*)</g)) {
    const t = title.trim();
    const v = unesc(value.trim());
    if (SKIP_CONTACT.test(t)) continue;
    let u = null;
    const handle = v.replace(/^@/, "");
    const netGuess = SOCIAL.find(([re]) => re.test(t))?.[1];
    const HANDLE_BASE = { Telegram: "https://t.me/", YouTube: "https://www.youtube.com/@", X: "https://x.com/", Instagram: "https://www.instagram.com/", Facebook: "https://www.facebook.com/", TikTok: "https://www.tiktok.com/@", Threads: "https://www.threads.net/@" };
    if (netGuess && HANDLE_BASE[netGuess] && /^@?[A-Za-z0-9_.-]{2,}$/.test(v) && !/\.[a-z]{2,}$/i.test(v) && !/^\d{6,}$/.test(v)) { social.push({ network: netGuess, url: HANDLE_BASE[netGuess] + handle }); continue; }
    if (/^facebook$/i.test(t) && /^\d{6,}$/.test(v)) { social.push({ network: "Facebook", url: `https://www.facebook.com/profile.php?id=${v}` }); continue; }
    try { const x = new URL(/^https?:\/\//i.test(v) ? v : "https://" + v); if (!x.hostname.includes(".")) throw 0; u = x.href; } catch { warn(id, `Некоректне посилання «${t}»: ${v}`); continue; }
    if (SITE.test(t)) { if (!websiteUrl) websiteUrl = u; continue; }
    const net = SOCIAL.find(([re]) => re.test(t));
    if (net) social.push({ network: net[1], url: u });
    else if (!websiteUrl && /\./.test(t)) websiteUrl = u;
    else warn(id, `Невідомий канал «${t}» пропущено`);
  }
  if (!websiteUrl) warn(id, "Сайт не вказано");

  const isActive = activeRegion.has(o.id);
  const primaryRegionId = activeRegion.get(o.id) || addrRegion || null;
  if (!primaryRegionId) issue(id, "Область не визначено");
  if (isActive && addrRegion && addrRegion !== activeRegion.get(o.id)) warn(id, `Область в адресі (${addrRegion}) відрізняється від області на мапі (${activeRegion.get(o.id)}), взято мапу`);

  const logoFile = logoFiles.find((f) => f.startsWith(o.id + "."));
  const logoSrc = logoFile ? join(SNAP, "logos", logoFile) : null;
  const logo = logoSrc && existsSync(logoSrc) ? `/logos/${slug}.webp` : null;
  if (!logo) warn(id, "Логотип відсутній");
  else logoJobs.push([logoSrc, join(ROOT, "public", logo)]);

  const prev = byId.get(id);
  const rec = {
    id, sourceId: o.id, slug: prev?.slug || slug, name, alternativeNames: [], description, websiteUrl, logo, cover: null, mediaType: mediaType || "online", coverage,
    primaryRegionId, locality, foundedYear,
    editorialPolicyUrl: null, ownershipInfoUrl: null, contactsUrl: null, advertisingPolicyUrl: null, correctionsPolicyUrl: null,
    publicSocialLinks: social, sourceUrl: `https://map.detector.media/?media=${o.id}`, sourceAddedAt: o.date ? o.date.slice(0, 10) : null,
    createdAt: prev?.createdAt || now, updatedAt: now,
    publicationStatus: "published", mapStatus: isActive ? "active" : "inactive",
  };
  if (prev) for (const k of PRESERVE) rec[k] = prev[k];
  if (prev && JSON.stringify({ ...prev, updatedAt: 0 }) === JSON.stringify({ ...rec, updatedAt: 0 })) rec.updatedAt = prev.updatedAt;
  out.push(rec);
}

// Keep records that exist only in our base (created in the admin), never delete
for (const m of existing) if (!out.find((r) => r.id === m.id)) out.push(m);

// Current-wave membership, derived from the live public list = results of the current wave
const waves = await read(join(DATA, "waves.json"));
const cur = waves.currentWaveId;
const mPath = join(DATA, "memberships.json");
const memberships = existsSync(mPath) ? await read(mPath) : [];
const key = (m) => `${m.mediaId}|${m.waveId}|${m.projectType}`;
const mMap = new Map(memberships.map((m) => [key(m), m]));
for (const r of out) {
  if (r.mapStatus !== "active") continue;
  const k = `${r.id}|${cur}|recommended_map`;
  if (!mMap.has(k)) mMap.set(k, { id: `ms-${r.id.slice(2)}-${cur}`, mediaId: r.id, waveId: cur, projectType: "recommended_map", status: "included", assessmentId: null, sourceReference: "Перелік на map.detector.media станом на " + meta.collectedAt.slice(0, 10), confirmedAt: meta.collectedAt.slice(0, 10), confirmedBy: "migration", publicNote: null, verification: "confirmed" });
}

// Logos: resize to 256 px max, WebP
if (WITH_LOGOS) {
  const sharp = (await import("sharp")).default;
  await mkdir(join(ROOT, "public", "logos"), { recursive: true });
  let n = 0;
  for (const [src, dst] of logoJobs) {
    if (existsSync(dst) && (await stat(dst)).mtimeMs > (await stat(src)).mtimeMs) { n++; continue; }
    await rm(dst, { force: true });
    try {
      await sharp(src, { failOn: "none" }).rotate().resize(256, 256, { fit: "inside", withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 90 }).toFile(dst);
      n++;
    } catch (e) { issue(dst, "Логотип не оброблено: " + e.message); }
  }
  report.stats.logosWritten = n;
}

// Checks against the published control set (wave 6, November 2026)
const active = out.filter((r) => r.mapStatus === "active");
const count = (f) => active.filter(f).length;
const byRegion = Object.fromEntries(regions.map((r) => [r.id, count((m) => m.primaryRegionId === r.id)]));
const CONTROL = { total: 317, online: 258, tv: 27, radio: 23, investigative: 9, regional: 286, national: 31,
  regions: { kyivska: 39, volynska: 32, odeska: 20, sumska: 19, donetska: 16, lvivska: 16, kharkivska: 16, rivnenska: 13, zakarpatska: 12, zaporizka: 12, khersonska: 12, poltavska: 11, chernihivska: 11, kirovohradska: 10, chernivetska: 10, dnipropetrovska: 9, luhanska: 9, mykolaivska: 9, vinnytska: 8, khmelnytska: 8, "ivano-frankivska": 6, zhytomyrska: 5, cherkaska: 5, krym: 5, ternopilska: 4 } };
const got = { total: active.length, online: count((m) => m.mediaType === "online"), tv: count((m) => m.mediaType === "tv"), radio: count((m) => m.mediaType === "radio"), investigative: count((m) => m.mediaType === "investigative"), regional: count((m) => m.coverage === "regional"), national: count((m) => m.coverage === "national") };
const checks = Object.entries(got).map(([k, v]) => ({ check: k, expected: CONTROL[k], actual: v, ok: CONTROL[k] === v }));
for (const [rid, exp] of Object.entries(CONTROL.regions)) checks.push({ check: "region:" + rid, expected: exp, actual: byRegion[rid], ok: exp === byRegion[rid] });
const domains = new Map();
for (const r of out) { if (!r.websiteUrl) continue; const d = new URL(r.websiteUrl).hostname.replace(/^www\./, ""); domains.set(d, [...(domains.get(d) || []), r.id]); }
for (const [d, ids] of domains) if (ids.length > 1) report.warnings.push({ id: ids.join(","), msg: `Спільний домен ${d}: можливо, кілька медіа однієї організації` });
report.stats = { ...report.stats, sourceObjects: objects.length, listedOnSource: listedAll.size, activeOnMap: active.length, inactive: out.length - active.length, withLogo: out.filter((r) => r.logo).length, withWebsite: out.filter((r) => r.websiteUrl).length, withDescription: out.filter((r) => r.description).length, withFoundedYear: out.filter((r) => r.foundedYear).length };
report.checks = checks;
report.allChecksPass = checks.every((c) => c.ok);

await writeFile(mediaPath, JSON.stringify(out, null, 1) + "\n");
await writeFile(mPath, JSON.stringify([...mMap.values()], null, 1) + "\n");
await mkdir(join(DATA, "reports"), { recursive: true });
await writeFile(join(DATA, "reports", "migration.json"), JSON.stringify(report, null, 1) + "\n");
console.log(JSON.stringify({ stats: report.stats, failed: checks.filter((c) => !c.ok), issues: report.issues.length, warnings: report.warnings.length }, null, 2));
