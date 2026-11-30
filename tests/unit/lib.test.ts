import { test } from "node:test";
import assert from "node:assert/strict";
import { plural, normalize, slugify, formatPeriod } from "../../src/lib/text";
import { search } from "../../src/lib/search";
import { summarize } from "../../src/lib/history";
import { binOf } from "../../src/lib/scale";
import type { Membership, Wave } from "../../src/lib/schema";

test("Ukrainian plural forms", () => {
  assert.equal(plural(1, "медіа", "медіа", "медіа"), "медіа");
  assert.equal(plural(1, "хвиля", "хвилі", "хвиль"), "хвиля");
  assert.equal(plural(3, "хвиля", "хвилі", "хвиль"), "хвилі");
  assert.equal(plural(11, "хвиля", "хвилі", "хвиль"), "хвиль");
  assert.equal(plural(22, "хвиля", "хвилі", "хвиль"), "хвилі");
  assert.equal(plural(25, "хвиля", "хвилі", "хвиль"), "хвиль");
});

test("normalize unifies apostrophes, dashes and case", () => {
  assert.equal(normalize("Слов’янськ"), normalize("слов'янськ"));
  assert.equal(normalize("Слов`янськ"), "словянськ");
  assert.equal(normalize("Івано–Франківськ"), "івано франківськ");
  assert.equal(slugify("Суспільне Новини"), "suspilne-novyny");
});

test("search: prefix, transliteration, domain and one typo", () => {
  const items = [
    { name: "Суспільне Новини", q: "суспільне новини | suspilne.media | київ" },
    { name: "Новинарня", q: "новинарня | novynarnia.com" },
    { name: "Ґрати", q: "ґрати | graty.me" },
  ].map((i) => ({ ...i, q: i.q + " | " + i.q }));
  assert.equal(search(items, "сусп")[0]!.name, "Суспільне Новини");
  assert.equal(search(items, "novynarnia")[0]!.name, "Новинарня");
  assert.equal(search(items, "suspilne")[0]!.name, "Суспільне Новини");
  assert.equal(search(items, "новинарян").length, 1, "one transposition is tolerated");
  assert.equal(search(items, "zzz").length, 0);
});

test("choropleth bins are fixed", () => {
  assert.deepEqual([0, 1, 4, 5, 9, 10, 19, 20, 39].map(binOf), [0, 1, 1, 2, 2, 3, 3, 4, 4]);
});

const W = (n: number, status: Wave["status"] = "published"): Wave => ({ id: `w${n}`, number: n, title: `Хвиля №${n}`, periodLabel: "", year: 2022 + n, periodStart: null, periodEnd: null, publishedAt: null, publishedAtPrecision: null, officialCount: null, methodologyVersionId: null, status, sourceUrl: null, notes: null });
const M = (w: number, status: Membership["status"]): Membership => ({ id: `${w}`, mediaId: "m", waveId: `w${w}`, projectType: "recommended_map", status, assessmentId: null, sourceReference: null, confirmedAt: null, confirmedBy: null, publicNote: null, verification: "confirmed" });

test("history: planned waves never count", () => {
  const h = summarize([W(1), W(2), W(3, "planned")], [M(1, "included"), M(2, "included")], "w2");
  assert.equal(h.completedWaves, 2);
  assert.equal(h.currentStreak, 2);
  assert.ok(h.phrases.includes("Представлене у 2 хвилях із 2"));
});

test("history: return after a confirmed gap keeps earlier badges", () => {
  const h = summarize([W(1), W(2), W(3)], [M(1, "included"), M(2, "not_selected"), M(3, "included")], "w3");
  assert.equal(h.includedCount, 2);
  assert.equal(h.returned, true);
  assert.equal(h.currentStreak, 1);
});

test("history: unknown is not treated as absence", () => {
  const h = summarize([W(1), W(2), W(3)], [M(3, "included")], "w3");
  assert.equal(h.hasGap, false);
  assert.equal(h.returned, false);
  assert.equal(h.hasUnknown, true);
  assert.ok(h.phrases[0]!.startsWith("Підтверджена участь"));
});

test("period formatting", () => {
  assert.equal(formatPeriod("2026-10-01", "2026-10-31"), "жовтень 2026");
  assert.equal(formatPeriod("2024-08-01", "2024-10-31"), "серпень–жовтень 2024");
});
