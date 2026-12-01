import type { SVGProps } from "react";
import { Eye, SealCheck, Scales } from "@phosphor-icons/react/dist/ssr";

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

/* Indicator icons: Phosphor duotone, one family with the rest of the interface. */
export function IconTransparency({ size = 24 }: P) {
  return <Eye size={size} weight="duotone" aria-hidden />;
}
export function IconStandards({ size = 24 }: P) {
  return <SealCheck size={size} weight="duotone" aria-hidden />;
}
export function IconEthics({ size = 24 }: P) {
  return <Scales size={size} weight="duotone" aria-hidden />;
}

export const INDICATOR_ICON = { transparency: IconTransparency, standards: IconStandards, ethics: IconEthics } as const;

/**
 * White List mark: the IMI tile with the letter M and the three dots cut out, so the gold
 * background shows through them. One even-odd path, no ids, safe to repeat on a page.
 */
const TILE = "M98.3 0H404a98.3 98.3 0 0 1 98.3 98.3V404a98.3 98.3 0 0 1-98.3 98.3H98.3A98.3 98.3 0 0 1 0 404V98.3A98.3 98.3 0 0 1 98.3 0Z";
const M = "M330.4,201.9h64.4v207.7h-60.2v-132.7l-82.8,101.5h-3l-82.8-101.5v132.7h-58.5v-207.7h66.2l78,99.7,78.6-99.7h.1Z";
const dot = (cx: number, cy: number) => `M${cx - 33.2} ${cy}a33.2 33.2 0 1 0 66.4 0a33.2 33.2 0 1 0-66.4 0Z`;
export const IMI_CUT_PATH = [TILE, M, dot(140.7, 126), dot(251, 125.95), dot(361.5, 126)].join("");

export function WhiteListMark({ size = 20, title, color = "#ffffff", className = "" }: { size?: number; title?: string; color?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 502.3 502.3" role={title ? "img" : undefined} aria-hidden={title ? undefined : true} className={`wl-mark ${className}`}>
      {title ? <title>{title}</title> : null}
      <path d={IMI_CUT_PATH} fill={color} fillRule="evenodd" />
    </svg>
  );
}
