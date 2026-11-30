import type { SVGProps } from "react";

/**
 * Original icons for the three assessment indicators and the two gold marks.
 * Drawn on a 24px grid with a 1.5 stroke so they sit next to Phosphor (regular) icons.
 */
type P = SVGProps<SVGSVGElement> & { size?: number; title?: string };

function Svg({ size = 24, title, children, ...rest }: P & { children: React.ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : true} role={title ? "img" : undefined} {...rest}>
      {title ? <title>{title}</title> : null}
      {children}
    </svg>
  );
}

/** Прозорість: an eye inside open viewfinder corners — information in plain sight. */
export function IconTransparency(p: P) {
  return (
    <Svg {...p}>
      <path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16" />
      <path d="M6.5 12s2-3.5 5.5-3.5 5.5 3.5 5.5 3.5-2 3.5-5.5 3.5S6.5 12 6.5 12Z" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/** Стандарти: a news page with a verification tick — checked, accurate reporting. */
export function IconStandards(p: P) {
  return (
    <Svg {...p}>
      <path d="M14 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8L14 3.5Z" />
      <path d="M14 3.5V8h4.5" />
      <path d="M8.5 11.5h4M8.5 8.5h2.5" />
      <path d="m9 16 2 2 4-4.5" />
    </Svg>
  );
}

/** Етика: balanced scales — responsibility and fairness. */
export function IconEthics(p: P) {
  return (
    <Svg {...p}>
      <path d="M12 4v16M8.5 20h7" />
      <path d="M5 7.5h14" />
      <circle cx="12" cy="5" r="1" />
      <path d="M5 7.5 2.75 13a2.25 2.25 0 0 0 4.5 0L5 7.5ZM19 7.5 16.75 13a2.25 2.25 0 0 0 4.5 0L19 7.5Z" />
    </Svg>
  );
}

export const INDICATOR_ICON = { transparency: IconTransparency, standards: IconStandards, ethics: IconEthics } as const;

/**
 * White List mark: a smooth gold rosette carrying the three dots of the IMI logo.
 * A rosette, not a coin: wave medallions are plain circles with a number, so the two never read as the same thing.
 * No crest, no text, no ribbon tails: nothing that imitates a state certificate.
 */
const ROSETTE = "M50.00 8.50Q60.90 2.23 68.01 12.61Q80.55 11.69 82.45 24.13Q94.15 28.74 90.46 40.77Q99.00 50.00 90.46 59.23Q94.15 71.26 82.45 75.87Q80.55 88.31 68.01 87.39Q60.90 97.77 50.00 91.50Q39.10 97.77 31.99 87.39Q19.45 88.31 17.55 75.87Q5.85 71.26 9.54 59.23Q1.00 50.00 9.54 40.77Q5.85 28.74 17.55 24.13Q19.45 11.69 31.99 12.61Q39.10 2.23 50.00 8.50Z";
export function WhiteListMark({ size = 20, title }: { size?: number; title?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} className="wl-mark">
      {title ? <title>{title}</title> : null}
      <path d={ROSETTE} fill="#f8c828" stroke="#a87912" strokeWidth={size < 32 ? 5 : 2.5} strokeLinejoin="round" />
      <circle cx="50" cy="50" r="27" fill="#fff7df" stroke="#a87912" strokeOpacity="0.5" strokeWidth={size < 32 ? 3 : 1.5} />
      <circle cx="37.5" cy="50" r="5.6" fill="#6e4f0b" />
      <circle cx="50" cy="50" r="5.6" fill="#6e4f0b" />
      <circle cx="62.5" cy="50" r="5.6" fill="#6e4f0b" />
    </svg>
  );
}
