import geo from "@data/geo/ukraine.json";
import regions from "@data/regions.json";

const NAME = new Map(regions.map((r) => [r.id, r.name]));
// Intro order: regions rise from the centre of the country outwards
const ORDER = new Map(
  [...geo.regions]
    .sort((a, b) => Math.hypot(a.cx - 500, a.cy - 340) - Math.hypot(b.cx - 500, b.cy - 340))
    .map((r, i) => [r.id, i]),
);

/**
 * The supplied map geometry: 25 region paths with white internal borders and the outer outline.
 * Rendered on the server so the ~160 KB of path data lives in HTML, not in the JavaScript bundle.
 * The supplied concentric circles are replaced by the animated RingLayers around the map.
 */
export function UkraineGeometry({ idPrefix = "r", interactive = true }: { idPrefix?: string; interactive?: boolean }) {
  const s = geo.style;
  return (
    <svg className="ua-map__svg" viewBox={geo.viewBox} preserveAspectRatio="xMidYMid meet" role={interactive ? "group" : undefined} aria-label={interactive ? "Мапа областей України" : undefined} aria-hidden={interactive ? undefined : true}>
      <g className="ua-map__regions">
        {geo.regions.map((r) => (
          <path
            key={r.id}
            id={`${idPrefix}-${r.id}`}
            data-region={r.id}
            d={r.d}
            className="ua-map__region"
            style={{ ["--i" as string]: ORDER.get(r.id) }}
            stroke={s.regionStroke}
            strokeWidth={s.regionStrokeWidth}
            strokeLinejoin="round"
            tabIndex={interactive ? 0 : undefined}
            role={interactive ? "button" : undefined}
            aria-label={interactive ? NAME.get(r.id) : undefined}
          />
        ))}
      </g>
      <path className="ua-map__outline" d={geo.outline} pathLength={1} fill="none" stroke={s.outlineStroke} strokeWidth={s.outlineStrokeWidth} strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" />
    </svg>
  );
}

export const REGION_ANCHORS: Record<string, { cx: number; cy: number }> = Object.fromEntries(geo.regions.map((r) => [r.id, { cx: r.cx, cy: r.cy }]));
