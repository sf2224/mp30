import type { Coverage, Level, MediaType } from "./schema";

/** Ukrainian plural: one (1, 21), few (2–4, 22–24), many (0, 5–20, 25…) */
export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export const fmt = (n: number) => new Intl.NumberFormat("uk-UA").format(n);

export const MEDIA_TYPE_LABEL: Record<MediaType, string> = {
  online: "Інтернет-видання",
  radio: "Радіо",
  tv: "Телебачення",
  investigative: "Центр журналістських розслідувань",
};
export const MEDIA_TYPE_SHORT: Record<MediaType, string> = {
  online: "Інтернет-видання",
  radio: "Радіо",
  tv: "Телебачення",
  investigative: "Центр розслідувань",
};
export const COVERAGE_LABEL: Record<Coverage, string> = { regional: "Регіональне", national: "Загальнонаціональне" };

export const INDICATOR = {
  transparency: { short: "Прозорість", full: "Прозорість і відповідальність" },
  standards: { short: "Стандарти", full: "Професійні стандарти" },
  ethics: { short: "Етика", full: "Журналістська етика" },
} as const;
export type IndicatorKey = keyof typeof INDICATOR;

/** Level labels agree in gender with the indicator noun when shown inline. */
export const LEVEL_LABEL: Record<Level, string> = {
  high: "Високий рівень",
  medium: "Середній рівень",
  low: "Низький рівень",
  not_assessed: "Не оцінено",
  not_applicable: "Не застосовується",
};
export const LEVEL_SHORT: Record<Level, string> = {
  high: "Високий",
  medium: "Середній",
  low: "Низький",
  not_assessed: "Не оцінено",
  not_applicable: "Н/з",
};
export const LEVEL_STEPS: Record<Level, number> = { high: 3, medium: 2, low: 1, not_assessed: 0, not_applicable: 0 };

const APOSTROPHES = /[’ʼ'`´‘]/g;
const LAT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ie", ж: "zh", з: "z", и: "y", і: "i", ї: "i", й: "i", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ь: "", ю: "iu", я: "ia", ы: "y", э: "e", ё: "e", ъ: "",
};

/** Lowercase, unify apostrophes, dashes and quotes, collapse spaces. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKC")
    .replace(APOSTROPHES, "")
    .replace(/[«»"“”„]/g, "")
    .replace(/[‐-―−-]/g, " ")
    .replace(/[.,:;!?()[\]/\\|+_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
export function translit(s: string): string {
  return [...s].map((c) => LAT[c] ?? c).join("");
}

export function slugify(s: string): string {
  return translit(normalize(s)).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
}

export function domainOf(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

const MONTHS_GEN = ["січня", "лютого", "березня", "квітня", "травня", "червня", "липня", "серпня", "вересня", "жовтня", "листопада", "грудня"];
const MONTHS_NOM = ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"];
export function formatDate(iso: string | null | undefined, precision: "day" | "month" | null = "day"): string {
  if (!iso) return "—";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (!y || !m) return "—";
  if (precision === "month") return `${MONTHS_NOM[m - 1]} ${y}`;
  return `${d} ${MONTHS_GEN[m - 1]} ${y}`;
}
export function formatPeriod(start: string | null, end: string | null): string | null {
  if (!start || !end) return null;
  const [y1, m1] = start.split("-").map(Number);
  const [y2, m2] = end.split("-").map(Number);
  if (!y1 || !m1 || !y2 || !m2) return null;
  if (y1 === y2 && m1 === m2) return `${MONTHS_NOM[m1 - 1]} ${y1}`;
  if (y1 === y2) return `${MONTHS_NOM[m1 - 1]}–${MONTHS_NOM[m2 - 1]} ${y1}`;
  return `${MONTHS_NOM[m1 - 1]} ${y1} – ${MONTHS_NOM[m2 - 1]} ${y2}`;
}

/** Short period label used by the wave stamp: "II півр. 2026" */
export function shortPeriod(label: string): string {
  return label.replace("півріччя", "півр.").replace(/\s+/g, " ");
}
