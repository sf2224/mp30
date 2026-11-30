import { colorOf } from "@/lib/scale";

/** CSS that paints each region by its count. Region ids come from the fixed region list. */
export function regionFillCss(scope: string, counts: Record<string, number>): string {
  return Object.entries(counts)
    .filter(([id]) => /^[a-z-]+$/.test(id))
    .map(([id, n]) => `${scope} [data-region="${id}"]{fill:${colorOf(n)}}`)
    .join("");
}
