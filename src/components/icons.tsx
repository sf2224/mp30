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
 * The White List's own logo: an open shield with a leaf-shaped tick, drawn without its square tile.
 * Its own colours by default, with the site's blue for the tick (the logo file has #3d6bff, almost the same).
 */
export function WhiteListLogo({ size, className = "", shield = "#222222", tick = "#405bff" }: { size?: number; className?: string; shield?: string; tick?: string }) {
  return (
    <svg width={size} height={size} viewBox="86.76 86.76 575.16 575.16" aria-hidden="true" className={`wl-logo ${className}`.trim()}>
      <path fill={shield} d="M380.68,86.76v56.11l-193.07,80.33v167.97s-4.23,62.01,73.28,139.52l-24.66,36.64s-39.64-17.44-71.05-85.61c-18.15-39.4-26.9-82.47-26.9-125.85v-169.75l242.4-99.35Z" />
      <path fill={shield} d="M610.39,386.23s-40.16,62.71-153.61,89.49c-113.45,26.78-157.98,93.87-172.07,124.17l91.3,62.03s218.88-88.96,234.38-275.69Z" />
      <path className="wl-logo__tick" fill={tick} d="M610.38,177.54c-120.65,23.49-221.74,120.6-263.46,208.69-5.28-7.03-9.88-13.15-12.25-16.3-1.14-1.52-2.34-3-3.65-4.38-30.52-32.46-72.2-41.63-103.03-36,4,54,44,102,89,133,16.84,12.61,17.6,14,17.6,14,0,0,.72-.92,1.97-2.56,45.78-58.77,103.45-77.14,163.43-104.44,83.78-38.13,111-96,110.39-192Z" />
    </svg>
  );
}
