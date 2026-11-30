import geo from "@data/geo/ukraine.json";
import regions from "@data/regions.json";

const NAME = new Map(regions.map((r) => [r.id, r.name]));

/**
 * The supplied map geometry, unchanged: 25 region paths, white internal borders,
 * the purple outer outline and the four concentric rings. Rendered on the server so
 * the ~160 KB of path data lives in HTML, not in the JavaScript bundle.
 * Media-hub markers, their labels and the old legend from the source files are not included.
 */
export function UkraineGeometry({ idPrefix = "r" }: { idPrefix?: string }) {
  const s = geo.style;
  return (
    <svg className="ua-map__svg" viewBox={geo.viewBox} preserveAspectRatio="xMidYMid meet" aria-hidden="false" role="group" aria-label="Мапа областей України">
      <g className="ua-map__rings" aria-hidden="true">
        {geo.circles.map((c) => (
          <circle key={c.r} cx={c.cx} cy={c.cy} r={c.r} fill="none" stroke={s.circleStroke} strokeWidth={s.circleStrokeWidth} />
        ))}
      </g>
      <g className="ua-map__regions">
        {geo.regions.map((r) => (
          <path
            key={r.id}
            id={`${idPrefix}-${r.id}`}
            data-region={r.id}
            d={r.d}
            className="ua-map__region"
            stroke={s.regionStroke}
            strokeWidth={s.regionStrokeWidth}
            strokeLinejoin="round"
            tabIndex={0}
            role="button"
            aria-label={NAME.get(r.id)}
          />
        ))}
      </g>
      <path className="ua-map__outline" d={geo.outline} fill="none" stroke={s.outlineStroke} strokeWidth={s.outlineStrokeWidth} strokeLinejoin="round" aria-hidden="true" />
    </svg>
  );
}

export const REGION_ANCHORS: Record<string, { cx: number; cy: number }> = Object.fromEntries(geo.regions.map((r) => [r.id, { cx: r.cx, cy: r.cy }]));
