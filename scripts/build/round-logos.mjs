// Prepares each media logo for a circular frame, starting from the original file every time.
// 1. Find the logo's own background colour from its border (transparent logos get white, or dark if the mark is white).
// 2. Find every pixel of the mark itself and its farthest point from the mark's centre.
// 3. Scale the original so that farthest point sits just inside the circle, on a circle filled with that background:
//    nothing of the mark is cut, and there are no white fields around it.
//    Round logos (a disc with a mark inside) are scaled to fill the circle edge to edge.
//    Photos and patterned artwork without a plain background fill the circle (cover).
// Output: public/logos-round/<name>-<hash>.webp (generated, gitignored). Returns Map<srcPath, outPath>.
import sharp from "sharp";
import { mkdir, stat, readFile } from "node:fs/promises";
import { join, basename } from "node:path";
import { createHash } from "node:crypto";

const SIZE = 256;
const VERSION = "v5";
const A = 320; // analysis size

const hex = ([r, g, b]) => "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

export async function analyse(src) {
  const meta = await sharp(src).metadata();
  const { data, info } = await sharp(src).ensureAlpha().resize(A, A, { fit: "inside" }).raw().toBuffer({ resolveWithObject: true });
  const w = info.width, h = info.height;
  const at = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2], data[i + 3]]; };
  const border = [];
  for (let x = 0; x < w; x++) border.push(at(x, 0), at(x, h - 1));
  for (let y = 1; y < h - 1; y++) border.push(at(0, y), at(w - 1, y));
  const clearShare = border.filter((p) => p[3] < 40).length / border.length;

  let bg, transparent = false;
  if (clearShare >= 0.5) {
    transparent = true;
    // white parts of the mark would vanish on white: if there are more light than dark pixels, use a dark circle
    let light = 0, dark = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 128) { const l = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255; if (l > 0.86) light++; else if (l < 0.35) dark++; }
    bg = light > dark && light > 0 ? [34, 34, 34] : [255, 255, 255];
  } else {
    const med = [0, 1, 2].map((k) => { const v = border.map((p) => p[k]).sort((a, b) => a - b); return v[v.length >> 1]; });
    const near = border.filter((p) => Math.abs(p[0] - med[0]) + Math.abs(p[1] - med[1]) + Math.abs(p[2] - med[2]) < 48).length / border.length;
    if (near < 0.45) return { mode: "cover", meta };
    bg = med;
  }

  const isMark = (x, y) => {
    const [r, g, b, a] = at(x, y);
    if (transparent) return a > 60;
    if (a < 60) return false;
    return Math.abs(r - bg[0]) + Math.abs(g - bg[1]) + Math.abs(b - bg[2]) > 54;
  };
  const rows = new Array(h).fill(0), cols = new Array(w).fill(0), pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (isMark(x, y)) { rows[y]++; cols[x]++; pts.push(x, y); }
  if (pts.length < 20) return { mode: "cover", meta };
  const first = (arr) => arr.findIndex((v) => v >= 2);
  const last = (arr) => arr.length - 1 - [...arr].reverse().findIndex((v) => v >= 2);
  const x0 = first(cols), x1 = last(cols), y0 = first(rows), y1 = last(rows);
  const cx = (x0 + x1 + 1) / 2, cy = (y0 + y1 + 1) / 2;
  const ds = [];
  for (let i = 0; i < pts.length; i += 2) ds.push(Math.hypot(pts[i] + 0.5 - cx, pts[i + 1] + 0.5 - cy));
  ds.sort((a, b) => a - b);
  const dmax = ds[Math.floor(ds.length * 0.998)] + 0.5;
  const bw = x1 - x0 + 1, bh = y1 - y0 + 1;
  const fill = pts.length / 2 / (bw * bh);
  const cornerEmpty = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].every(([x, y]) => !isMark(x, y));
  const disc = Math.abs(bw / bh - 1) < 0.06 && fill > 0.68 && fill < 0.86 && cornerEmpty;
  // A tile (a rounded square that fills the picture): take its inside, where its own colour is the background
  if (bw / w > 0.9 && bh / h > 0.9 && fill > 0.85) return { mode: "tile", meta };
  const k = meta.width / w; // analysis px -> original px
  return { mode: "fit", meta, bg, cx: cx * k, cy: cy * k, dmax: dmax * k, disc };
}

async function roundOne(src, out, depth = 0, forceCover = false) {
  const r = forceCover ? { mode: "cover" } : await analyse(src);
  if (r.mode === "tile" && depth === 0) {
    const m = Math.round(Math.min(r.meta.width, r.meta.height) * 0.1);
    const inner = await sharp(src).extract({ left: m, top: m, width: r.meta.width - 2 * m, height: r.meta.height - 2 * m }).png().toBuffer();
    return roundOne(inner, out, 1);
  }
  if (r.mode === "tile") r.mode = "cover";
  if (r.mode === "cover") {
    await sharp(src).flatten({ background: "#ffffff" }).resize(SIZE, SIZE, { fit: "cover", position: "centre" }).webp({ quality: 88 }).toFile(out);
    return;
  }
  const target = r.disc ? SIZE * 0.505 : SIZE * 0.43;
  const k = target / r.dmax;
  const W = Math.max(1, Math.round(r.meta.width * k)), H = Math.max(1, Math.round(r.meta.height * k));
  const bg = hex(r.bg);
  const scaled = await sharp(src).flatten({ background: bg }).resize(W, H, { kernel: "lanczos3" }).png().toBuffer();
  const C = Math.max(W, H) + SIZE * 2;
  const left = Math.round(C / 2 - r.cx * k), top = Math.round(C / 2 - r.cy * k);
  const big = await sharp({ create: { width: C, height: C, channels: 3, background: bg } }).composite([{ input: scaled, left, top }]).png().toBuffer();
  await sharp(big).extract({ left: Math.round((C - SIZE) / 2), top: Math.round((C - SIZE) / 2), width: SIZE, height: SIZE }).webp({ quality: 90 }).toFile(out);
}

export async function roundLogos(root, logos) {
  const outDir = join(root, "public/logos-round");
  await mkdir(outDir, { recursive: true });
  const map = new Map();
  for (const p of logos) {
    if (!p || !p.startsWith("/logos/")) continue;
    const src = join(root, "public", p);
    try {
      const h = createHash("sha1").update(VERSION).update(await readFile(src)).digest("hex").slice(0, 8);
      const name = basename(p).replace(/\.\w+$/, "") + "-" + h + ".webp";
      const out = join(outDir, name);
      // files named *-cover.* are already framed by hand: fill the circle with them as they are
      if (!(await stat(out).catch(() => null))) await roundOne(src, out, 0, /-cover\.\w+$/.test(p));
      map.set(p, "/logos-round/" + name);
    } catch (e) {
      console.warn("round-logos: kept original for", p, e.message);
    }
  }
  return map;
}
