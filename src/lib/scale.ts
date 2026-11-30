/**
 * Choropleth scale. Fixed bins, never recomputed from filtered results.
 * The colour shows how many recommended media are in a region, not their quality.
 * Values refine the brief's starting proposal: the 0 and 1–4 steps were nearly identical
 * and 10–19 matched the outline colour, so each step is now visibly distinct while staying
 * inside the supplied SVG's lavender family.
 */
export const SCALE = [
  { min: 0, max: 0, label: "0", color: "var(--map-0)", hex: "#f4f1fb" },
  { min: 1, max: 4, label: "1–4", color: "var(--map-1)", hex: "#e7dff7" },
  { min: 5, max: 9, label: "5–9", color: "var(--map-2)", hex: "#d3c4f1" },
  { min: 10, max: 19, label: "10–19", color: "var(--map-3)", hex: "#b49ee4" },
  { min: 20, max: Infinity, label: "20+", color: "var(--map-4)", hex: "#8f6fd4" },
] as const;

export function binOf(count: number): number {
  return SCALE.findIndex((s) => count >= s.min && count <= s.max);
}
export function colorOf(count: number): string {
  return SCALE[Math.max(0, binOf(count))]!.color;
}
