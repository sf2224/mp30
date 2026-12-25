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

/**
 * The White List's own logo: an open shield with a leaf-shaped tick, drawn without its square tile.
 * Its own colours by default, with the site's blue for the tick (the logo file has #3d6bff, almost the same).
 */
export function WhiteListLogo({ className = "", shield = "#222222", tick = "#405bff" }: { className?: string; shield?: string; tick?: string }) {
  return (
    <svg viewBox="86.76 86.76 575.16 575.16" aria-hidden="true" className={`wl-logo ${className}`.trim()}>
      <path fill={shield} d="M380.68,86.76v56.11l-193.07,80.33v167.97s-4.23,62.01,73.28,139.52l-24.66,36.64s-39.64-17.44-71.05-85.61c-18.15-39.4-26.9-82.47-26.9-125.85v-169.75l242.4-99.35Z" />
      <path fill={shield} d="M610.39,386.23s-40.16,62.71-153.61,89.49c-113.45,26.78-157.98,93.87-172.07,124.17l91.3,62.03s218.88-88.96,234.38-275.69Z" />
      <path className="wl-logo__tick" fill={tick} d="M610.38,177.54c-120.65,23.49-221.74,120.6-263.46,208.69-5.28-7.03-9.88-13.15-12.25-16.3-1.14-1.52-2.34-3-3.65-4.38-30.52-32.46-72.2-41.63-103.03-36,4,54,44,102,89,133,16.84,12.61,17.6,14,17.6,14,0,0,.72-.92,1.97-2.56,45.78-58.77,103.45-77.14,163.43-104.44,83.78-38.13,111-96,110.39-192Z" />
    </svg>
  );
}
