// Downloads media logos referenced in the saved public profiles (the logo block, largest size).
// Usage: node scripts/source/logos.mjs <snapshot-dir>
import { readFile, writeFile, readdir, mkdir, rm } from "node:fs/promises";
import { join } from "node:path";
const SNAP = process.argv[2] || "source-cache";
const UA = "Mozilla/5.0 (compatible; data-migration)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await rm(join(SNAP, "logos"), { recursive: true, force: true });
await mkdir(join(SNAP, "logos"), { recursive: true });
const index = {};
let ok = 0, none = 0;
for (const f of (await readdir(join(SNAP, "profiles"))).sort()) {
  const id = f.replace(".json", "");
  let sec = "";
  try { sec = JSON.parse(await readFile(join(SNAP, "profiles", f), "utf8")).section || ""; } catch { continue; }
  const block = sec.match(/media-section__logo[^>]*>\s*<img([^>]*)>/);
  if (!block) { none++; continue; }
  const attrs = block[1];
  const srcset = attrs.match(/srcset="([^"]+)"/)?.[1];
  let url = attrs.match(/src="([^"]+)"/)?.[1];
  if (srcset) {
    const best = srcset.split(",").map((s) => s.trim().split(/\s+/)).map(([u, w]) => [u, parseInt(w) || 0]).sort((a, b) => b[1] - a[1])[0];
    if (best?.[0]) url = best[0];
  }
  if (!url) { none++; continue; }
  await sleep(350);
  try {
    const res = await fetch(url, { headers: { "user-agent": UA } });
    if (!res.ok) { none++; continue; }
    const ext = url.split("?")[0].split(".").pop().toLowerCase();
    await writeFile(join(SNAP, "logos", `${id}.${ext}`), Buffer.from(await res.arrayBuffer()));
    index[id] = url; ok++;
  } catch { none++; }
}
await writeFile(join(SNAP, "logos.json"), JSON.stringify(index, null, 1));
console.log({ ok, none });
