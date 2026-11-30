// Post-build checks on the static export.
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
const OUT = new URL("../../out/", import.meta.url).pathname;
const DEMO = process.env.DEMO === "1";
async function* walk(d) { for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) yield* walk(p); else yield p; } }
let demoHits = 0;
for await (const f of walk(OUT)) {
  if (!/\.(html|js|json|txt)$/.test(f)) continue;
  const s = await readFile(f, "utf8");
  if (s.includes("demo-ms-") || s.includes("demo-as-")) demoHits++;
}
if (!DEMO && demoHits) { console.error(`postbuild: demo data found in ${demoHits} files of a production build`); process.exit(1); }
await writeFile(join(OUT, ".nojekyll"), "");
await writeFile(join(OUT, "robots.txt"), "User-agent: *\nDisallow: /\n");
console.log(`postbuild: ok${DEMO ? " (demo build, " + demoHits + " files carry demo data)" : ", no demo data"}`);
