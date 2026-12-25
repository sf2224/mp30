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
    <svg width={size} height={size} viewBox="62.08 62.08 411.53 411.53" aria-hidden="true" className={`wl-logo ${className}`.trim()}>
      <path fill={shield} d="M272.38,62.08v40.14l-138.14,57.48v120.18s-3.03,44.37,52.43,99.83l-17.65,26.22s-28.36-12.48-50.84-61.26c-12.99-28.19-19.25-59.01-19.25-90.05v-121.45l173.44-71.09Z" />
      <path fill={shield} d="M436.74,276.35s-28.74,44.87-109.91,64.03c-81.17,19.16-113.03,67.17-123.12,88.85l65.33,44.38s156.61-63.65,167.7-197.26Z" />
      <path className="wl-logo__tick" fill={tick} d="M436.74,127.03s-145.71,28.53-206.13,156.14c0,0-28.99-52.71-62.12-49.18,0,0-15.25,66.49,47.15,114.59,0,0,26.32-31.18,64.83-49.28s90.18-35.9,113.33-56.39c18.96-16.78,38.97-38.8,42.93-115.89Z" />
    </svg>
  );
}
