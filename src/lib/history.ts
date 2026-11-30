import type { Membership, Wave } from "./schema";
import { plural } from "./text";

export type WaveCell = { wave: Wave; membership: Membership | null; status: Membership["status"] };

export type HistorySummary = {
  cells: WaveCell[];
  completedWaves: number;
  includedCount: number;
  firstIncludedYear: number | null;
  lastIncluded: Wave | null;
  currentStreak: number;
  inCurrentWave: boolean;
  hasGap: boolean;
  returned: boolean;
  hasUnknown: boolean;
  phrases: string[];
};

/** Completed waves only: planned and in-progress waves never count or produce empty badges. */
export function completedWaves(waves: Wave[]): Wave[] {
  return waves.filter((w) => w.status === "published" || w.status === "archived").sort((a, b) => a.number - b.number);
}

export function summarize(waves: Wave[], memberships: Membership[], currentWaveId: string): HistorySummary {
  const done = completedWaves(waves);
  const byWave = new Map(memberships.filter((m) => m.projectType === "recommended_map").map((m) => [m.waveId, m]));
  const cells: WaveCell[] = done.map((wave) => {
    const membership = byWave.get(wave.id) ?? null;
    return { wave, membership, status: membership?.status ?? "unknown" };
  });
  const included = cells.filter((c) => c.status === "included");
  const firstIncludedYear = included[0]?.wave.year ?? null;
  const lastIncluded = included.at(-1)?.wave ?? null;
  const inCurrentWave = byWave.get(currentWaveId)?.status === "included";

  let currentStreak = 0;
  for (let i = cells.length - 1; i >= 0; i--) {
    if (cells[i]!.status === "included") currentStreak++;
    else break;
  }
  // A gap is only a confirmed gap: "not_selected" between two inclusions. Unknown is never treated as absence.
  const firstIdx = cells.findIndex((c) => c.status === "included");
  const lastIdx = cells.map((c) => c.status).lastIndexOf("included");
  const between = firstIdx >= 0 ? cells.slice(firstIdx, lastIdx + 1) : [];
  const hasGap = between.some((c) => c.status === "not_selected");
  const returned = hasGap && cells[lastIdx]?.status === "included";
  const hasUnknown = cells.some((c) => c.status === "unknown");

  const phrases: string[] = [];
  if (firstIncludedYear) {
    const allKnown = cells.slice(0, firstIdx).every((c) => c.status !== "unknown");
    phrases.push(allKnown ? `На Мапі з ${firstIncludedYear} року` : `Підтверджена участь з ${firstIncludedYear} року`);
  }
  if (included.length) phrases.push(`Представлене у ${included.length} ${plural(included.length, "хвилі", "хвилях", "хвилях")} із ${done.length}`);
  if (currentStreak >= 2) phrases.push(`${currentStreak} ${plural(currentStreak, "хвиля", "хвилі", "хвиль")} поспіль`);
  if (returned && lastIncluded) phrases.push(`Повторно включене у ${lastIncluded.year} році`);
  if (inCurrentWave) phrases.push("Представлене в актуальній хвилі");

  return { cells, completedWaves: done.length, includedCount: included.length, firstIncludedYear, lastIncluded, currentStreak, inCurrentWave, hasGap, returned, hasUnknown, phrases };
}
