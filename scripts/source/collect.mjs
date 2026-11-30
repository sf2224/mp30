// Collects the public data of the current map site into a raw snapshot folder.
// Public endpoints only, ~1 request per 0.6 s, no authentication.
// The snapshot is parsed later by scripts/migrate/build.mjs (idempotent).
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const BASE = process.env.SOURCE_BASE || "https://map.detector.media";
const OUT = process.argv[2] || "source-cache";
const AJAX = BASE + "/wp-admin/admin-ajax.php";
const UA = "Mozilla/5.0 (compatible; data-migration)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url, init = {}) {
  await sleep(600);
  for (let a = 0; a < 3; a++) {
    try {
      const res = await fetch(url, { ...init, headers: { "user-agent": UA, ...(init.headers || {}) } });
      return { status: res.status, headers: Object.fromEntries(res.headers), body: await res.text(), buf: null, res };
    } catch (e) { await sleep(2000); }
  }
  return { status: 0, headers: {}, body: "" };
}
const post = (fields) => {
  const body = new URLSearchParams();
  for (const [k, v] of fields) body.append(k, v);
  return get(AJAX, { method: "POST", body, headers: { "content-type": "application/x-www-form-urlencoded; charset=UTF-8", "x-requested-with": "XMLHttpRequest" } });
};

await mkdir(join(OUT, "profiles"), { recursive: true });
await mkdir(join(OUT, "logos"), { recursive: true });
await mkdir(join(OUT, "lists"), { recursive: true });
const meta = { collectedAt: new Date().toISOString(), base: BASE, steps: [] };

const home = await get(BASE + "/");
await writeFile(join(OUT, "home.html"), home.body);

// REST: all objects with featured media
const objects = [];
for (let p = 1; p <= 10; p++) {
  const r = await get(`${BASE}/wp-json/wp/v2/object?per_page=100&page=${p}&_embed=wp:featuredmedia,wp:term`);
  if (r.status !== 200) break;
  const arr = JSON.parse(r.body);
  objects.push(...arr);
  if (p >= Number(r.headers["x-wp-totalpages"] || 1)) break;
}
await writeFile(join(OUT, "objects.json"), JSON.stringify(objects));
meta.steps.push({ objects: objects.length });
for (const tax of ["object_type", "year"]) {
  const r = await get(`${BASE}/wp-json/wp/v2/${tax}?per_page=100`);
  await writeFile(join(OUT, `tax-${tax}.json`), r.body);
}

// Lists by scope via the public filter endpoint, following pagination
async function list(name, fields) {
  const pages = [];
  let r = await post([...fields, ["order", "DESC"], ["action", "mediamap_posts_filters"]]);
  let data; try { data = JSON.parse(r.body); } catch { data = { raw: r.body }; }
  pages.push(data);
  const max = Number(data.max_num_pages || 1);
  for (let paged = 1; paged < max; paged++) {
    const q = await post([["action", "mediamap_posts_query"], ["query_string", data.query_vars], ["paged", String(paged)]]);
    try { pages.push(JSON.parse(q.body)); } catch { pages.push({ raw: q.body }); }
  }
  await writeFile(join(OUT, "lists", name + ".json"), JSON.stringify(pages));
  meta.steps.push({ list: name, pages: pages.length, max });
}
await list("all", []);
await list("national", [["size_company[]", "Національний"]]);
await list("regional", [["size_company[]", "Регіональний"]]);
for (const [v, n] of [["28", "online"], ["29", "radio"], ["30", "tv"], ["163", "investigative"]]) await list("type-" + n, [["media-type[]", v]]);

// Profiles of every object id known to REST
let ok = 0;
for (const o of objects) {
  const r = await post([["action", "view_media_post"], ["media_id", String(o.id)]]);
  await writeFile(join(OUT, "profiles", o.id + ".json"), r.body);
  if (r.status === 200 && r.body) ok++;
}
meta.steps.push({ profiles: ok });

// Logos: original featured image files
let logos = 0;
for (const o of objects) {
  const fm = o._embedded?.["wp:featuredmedia"]?.[0];
  const url = fm?.source_url;
  if (!url) continue;
  await sleep(400);
  try {
    const res = await fetch(url, { headers: { "user-agent": UA } });
    if (!res.ok) continue;
    const ext = (url.split(".").pop() || "img").split("?")[0].toLowerCase();
    await writeFile(join(OUT, "logos", `${o.id}.${ext}`), Buffer.from(await res.arrayBuffer()));
    logos++;
  } catch {}
}
meta.steps.push({ logos });
await writeFile(join(OUT, "_meta.json"), JSON.stringify(meta, null, 2));
console.log(JSON.stringify(meta, null, 2));
