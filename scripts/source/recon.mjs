// Recon of the public source site: saves raw HTML, theme scripts and REST payloads.
// Uses only public pages, a low request rate and no authentication.
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const BASE = process.env.SOURCE_BASE || "https://map.detector.media";
const OUT = process.argv[2] || "source-cache";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const UA = "Mozilla/5.0 (compatible; data-migration; +contact via repository owner)";

async function get(url) {
  await sleep(700);
  const res = await fetch(url, { headers: { "user-agent": UA } });
  const body = await res.text();
  return { status: res.status, headers: Object.fromEntries(res.headers), body };
}

await mkdir(join(OUT, "assets"), { recursive: true });
const log = [];
const save = async (name, r) => { await writeFile(join(OUT, name), r.body); log.push({ name, status: r.status, total: r.headers["x-wp-total"], pages: r.headers["x-wp-totalpages"] }); };

const home = await get(BASE + "/");
await save("home.html", home);
const obj = await get(BASE + "/object/fakty-ictv/");
await save("object-fakty-ictv.html", obj);

const srcs = new Set();
for (const m of home.body.matchAll(/(?:src|href)=["']([^"']+\.(?:js|css|svg)(?:\?[^"']*)?)["']/g)) srcs.add(new URL(m[1], BASE).href);
let i = 0;
for (const s of srcs) {
  if (!s.startsWith(BASE)) continue;
  const r = await get(s);
  const name = "assets/" + String(i++).padStart(2, "0") + "-" + s.split("/").pop().split("?")[0];
  await save(name, r);
}

for (const tax of ["object_type", "year", "filter"]) {
  await save(`tax-${tax}.json`, await get(`${BASE}/wp-json/wp/v2/${tax}?per_page=100`));
}
for (let p = 1; p <= 5; p++) {
  const r = await get(`${BASE}/wp-json/wp/v2/object?per_page=100&page=${p}&_embed=wp:featuredmedia`);
  if (r.status !== 200) break;
  await save(`objects-p${p}.json`, r);
}
await save("types-object.json", await get(`${BASE}/wp-json/wp/v2/types/object`));
await writeFile(join(OUT, "_log.json"), JSON.stringify(log, null, 2));
console.log(log);
