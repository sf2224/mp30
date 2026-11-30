// Generates DEMO participation histories and assessment levels for interface testing.
// Deterministic (seeded per media id), never merged into a production build (see prepare-data.mjs).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const ROOT = new URL("../../", import.meta.url).pathname;
const media = JSON.parse(await readFile(join(ROOT, "data/media.json"), "utf8"));
const { waves, currentWaveId } = JSON.parse(await readFile(join(ROOT, "data/waves.json"), "utf8"));
const done = waves.filter((w) => w.status === "published").sort((a, b) => a.number - b.number);
const N = done.length;

function rng(seedStr) {
  let h = 2166136261;
  for (const c of seedStr) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Pinned scenarios so every state in the brief is visible on a known profile
const PIN = {
  "m-370": "all", // Суспільне Новини — in all six waves
  "m-373": "returned", // NV — left, then came back
  "m-701": "gap1",
  "m-258": "first2024",
  "m-829": "first2026",
  "m-599": "multiGap",
};
const firstWaveWeights = [0.44, 0.1, 0.08, 0.13, 0.15, 0.1]; // roughly follows 142 → 317 growth

const memberships = [];
const assessments = [];
const LEVELS = ["high", "high", "high", "medium", "medium", "low"];
const push = (m, w, status) => memberships.push({ id: `demo-ms-${m.id.slice(2)}-${w.id}`, mediaId: m.id, waveId: w.id, projectType: "recommended_map", status, assessmentId: null, sourceReference: "Демонстраційні дані", confirmedAt: null, confirmedBy: "demo", publicNote: null, verification: "unverified" });

for (const m of media) {
  const r = rng(m.id);
  const active = m.mapStatus === "active";
  let states = new Array(N).fill("unknown");
  const scenario = PIN[m.id] || (active ? null : "dropped");
  const fill = (from, to, s) => { for (let i = from; i <= to; i++) states[i] = s; };
  if (scenario === "all") fill(0, N - 1, "included");
  else if (scenario === "returned") { fill(0, 2, "included"); states[3] = "not_selected"; states[4] = "not_selected"; states[5] = "included"; }
  else if (scenario === "gap1") { fill(0, N - 1, "included"); states[3] = "not_selected"; }
  else if (scenario === "first2024") { states[0] = "not_assessed"; fill(1, N - 1, "included"); }
  else if (scenario === "first2026") { fill(0, 3, "not_assessed"); fill(4, N - 1, "included"); states[4] = "not_selected"; }
  else if (scenario === "multiGap") { states = ["included", "not_selected", "included", "not_selected", "included", "included"].slice(0, N); }
  else if (scenario === "dropped") { const f = Math.floor(r() * 3); fill(f, N - 2, "included"); states[N - 1] = "not_selected"; }
  else {
    let x = r(), first = 0;
    for (let i = 0, acc = 0; i < N; i++) { acc += firstWaveWeights[i]; if (x <= acc) { first = i; break; } }
    for (let i = 0; i < first; i++) states[i] = r() < 0.5 ? "not_assessed" : "unknown";
    for (let i = first; i < N; i++) states[i] = "included";
    if (first < N - 2 && r() < 0.12) states[first + 1 + Math.floor(r() * (N - 2 - first))] = "not_selected";
    if (r() < 0.06) states[Math.floor(r() * Math.max(1, first))] = "unknown";
  }
  done.forEach((w, i) => {
    if (w.id === currentWaveId && active) return; // real record already exists for the current wave
    if (states[i] !== "unknown") push(m, w, states[i]);
  });

  // Demo levels for the current wave; radio and TV omit one indicator to exercise "not applicable"
  const pick = () => LEVELS[Math.floor(r() * LEVELS.length)];
  const t = pick(), s = pick(), e = pick();
  assessments.push({
    id: `demo-as-${m.id.slice(2)}`, mediaId: m.id, waveId: currentWaveId, methodologyVersionId: "m-15",
    transparency: t, standards: s, ethics: m.mediaType === "radio" && r() < 0.3 ? "not_applicable" : e,
    indicators: [
      { group: "transparency", key: "contacts", label: "Контактна інформація", level: t },
      { group: "transparency", key: "ownership", label: "Прозорість власності", level: r() < 0.8 ? t : "medium" },
      { group: "transparency", key: "policies", label: "Редакційні політики", level: r() < 0.7 ? t : "low" },
      { group: "standards", key: "balance", label: "Баланс", level: s },
      { group: "standards", key: "accuracy", label: "Достовірність", level: r() < 0.85 ? s : "medium" },
      { group: "standards", key: "separation", label: "Відокремлення фактів від коментарів", level: s },
      { group: "standards", key: "authorship", label: "Авторство матеріалів", level: r() < 0.8 ? s : "medium" },
      { group: "standards", key: "own_content", label: "Власний контент", level: r() < 0.8 ? s : "high" },
      { group: "ethics", key: "ads", label: "Маркування реклами", level: e },
      { group: "ethics", key: "harmful", label: "Відсутність шкідливого контенту", level: e === "not_applicable" ? "not_applicable" : "high" },
    ],
    assessedAt: "2026-10-31", approvalStatus: "approved", approvedAt: "2026-11-26", sourceReference: "Демонстраційні дані",
  });
}

await mkdir(join(ROOT, "data/demo"), { recursive: true });
await writeFile(join(ROOT, "data/demo/memberships.json"), JSON.stringify(memberships) + "\n");
await writeFile(join(ROOT, "data/demo/assessments.json"), JSON.stringify(assessments) + "\n");
await writeFile(join(ROOT, "data/demo/README.md"), "Демонстраційні дані для внутрішнього прототипу. Згенеровано scripts/build/demo-data.mjs із фіксованим зерном.\nПотрапляють у збірку лише з DEMO=1 і завжди з позначкою «Демонстраційні дані».\n");
console.log({ memberships: memberships.length, assessments: assessments.length });
