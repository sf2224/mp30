// Prepares each media logo for a circular frame, so no white fields show around it.
// The logo's own background colour fills the whole circle; the mark is trimmed and scaled to sit
// inside the circle with its corners clear. Full-bleed artwork (photos, patterns) fills the circle.
// Output: public/logos-round/<name>.webp (generated, gitignored). Returns Map<srcPath, outPath>.
import sharp from "sharp";
import { mkdir, readdir, stat } from "node:fs/promises";
import { join, basename } from "node:path";

const SIZE = 256;

function borderStats(data, w, h, ch) {
  const px = [];
  const at = (x, y) => { const i = (y * w + x) * ch; return [data[i], data[i + 1], data[i + 2], ch === 4 ? data[i + 3] : 255]; };
  for (let x = 0; x < w; x++) { px.push(at(x, 0), at(x, h - 1)); }
  for (let y = 1; y < h - 1; y++) { px.push(at(0, y), at(w - 1, y)); }
  const med = [0, 1, 2, 3].map((k) => { const v = px.map((p) => p[k]).sort((a, b) => a - b); return v[v.length >> 1]; });
  const clear = px.filter((p) => p[3] < 40).length / px.length;
  const close = px.filter((p) => Math.abs(p[0] - med[0]) + Math.abs(p[1] - med[1]) + Math.abs(p[2] - med[2]) < 36 && Math.abs(p[3] - med[3]) < 40).length;
  return { med, share: close / px.length, clear };
}

const hex = ([r, g, b]) => "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");

async function meanLuma(img) {
  const { data, info } = await img.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let s = 0, n = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) { s += 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; n++; }
  return n ? s / n / 255 : 0.5;
}

async function roundOne(src, out) {
  const base = sharp(src).ensureAlpha();
  const { data, info } = await base.clone().raw().toBuffer({ resolveWithObject: true });
  const outer = borderStats(data, info.width, info.height, 4);

  let bg, fit = "contain", trimmed;
  if (outer.clear >= 0.5) {
    // transparent background: trim transparency, pick a backdrop that contrasts with the mark
    trimmed = sharp(await base.clone().trim({ threshold: 1 }).png().toBuffer());
    bg = (await meanLuma(trimmed)) > 0.72 ? "#222222" : "#ffffff";
  } else if (outer.share >= 0.3) {
    // uniform background: trim it away; if what's left is a solid tile, its colour becomes the backdrop
    bg = hex(outer.med);
    trimmed = sharp(await base.clone().flatten({ background: bg }).trim({ background: bg, threshold: 18 }).png().toBuffer());
    const t = await trimmed.clone().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const inner = borderStats(t.data, t.info.width, t.info.height, 4);
    if (inner.share >= 0.7) {
      bg = hex(inner.med);
      // shave the tile's own rim so its rounded corners don't show inside the circle
      const m = Math.round(Math.min(t.info.width, t.info.height) * 0.04);
      if (t.info.width > 4 * m && t.info.height > 4 * m) trimmed = sharp(await trimmed.clone().extract({ left: m, top: m, width: t.info.width - 2 * m, height: t.info.height - 2 * m }).png().toBuffer());
    }
  } else {
    fit = "cover";
  }

  if (fit === "cover") {
    await sharp(src).resize(SIZE, SIZE, { fit: "cover", position: "centre" }).flatten({ background: "#ffffff" }).webp({ quality: 86 }).toFile(out);
    return;
  }
  const meta = await trimmed.metadata();
  const w = meta.width || 1, h = meta.height || 1;
  // largest size whose corners stay inside the circle (radius 0.43 * SIZE), capped so thin marks don't touch the rim
  const k = Math.min((0.86 * SIZE) / Math.hypot(w, h), (0.8 * SIZE) / w, (0.8 * SIZE) / h);
  const rw = Math.max(1, Math.round(w * k)), rh = Math.max(1, Math.round(h * k));
  const mark = await trimmed.resize(rw, rh).png().toBuffer();
  await sharp({ create: { width: SIZE, height: SIZE, channels: 4, background: bg } })
    .composite([{ input: mark, left: Math.round((SIZE - rw) / 2), top: Math.round((SIZE - rh) / 2) }])
    .flatten({ background: bg })
    .webp({ quality: 88 })
    .toFile(out);
}

export async function roundLogos(root, logos) {
  const outDir = join(root, "public/logos-round");
  await mkdir(outDir, { recursive: true });
  const map = new Map();
  for (const p of logos) {
    if (!p || !p.startsWith("/logos/")) continue;
    const src = join(root, "public", p);
    const name = basename(p).replace(/\.\w+$/, "") + ".webp";
    const out = join(outDir, name);
    try {
      const [a, b] = await Promise.all([stat(src), stat(out).catch(() => null)]);
      if (!b || b.mtimeMs < a.mtimeMs) await roundOne(src, out);
      map.set(p, "/logos-round/" + name);
    } catch (e) {
      console.warn("round-logos: kept original for", p, e.message);
    }
  }
  return map;
}
