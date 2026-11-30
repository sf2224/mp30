import { normalize, translit } from "./text";

/** True if a and b differ by at most one edit (insert, delete, substitute or swap of adjacent letters). */
function within1(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length === b.length && a[i] === b[j + 1] && a[i + 1] === b[j]) { i += 2; j += 2; continue; }
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/**
 * Scores an item for a query. Every query token must match a word of the haystack
 * by prefix, by substring (3+ letters) or, for tokens of 5+ letters, within one edit.
 * Cyrillic and Latin spellings both match through transliteration.
 */
export function score(hay: string, name: string, query: string): number {
  const q = normalize(query);
  if (!q) return 1;
  const tokens = q.split(" ").filter(Boolean);
  const words = hay.split(/[\s|]+/).filter(Boolean);
  const n = normalize(name);
  let total = 0;
  for (const t0 of tokens) {
    const variants = [t0, translit(t0)];
    let best = 0;
    for (const t of variants) {
      if (n === t) best = Math.max(best, 100);
      else if (n.startsWith(t)) best = Math.max(best, 60);
      for (const w of words) {
        if (w === t) best = Math.max(best, 40);
        else if (w.startsWith(t)) best = Math.max(best, 30);
        else if (t.length >= 3 && w.includes(t)) best = Math.max(best, 15);
        else if (t.length >= 5 && within1(t, w.slice(0, t.length + 1)) ) best = Math.max(best, 8);
      }
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

export function search<T extends { q: string; name: string }>(items: T[], query: string): T[] {
  if (!normalize(query)) return items;
  return items
    .map((it) => [it, score(it.q, it.name, query)] as const)
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1] || a[0].name.localeCompare(b[0].name, "uk"))
    .map(([it]) => it);
}
