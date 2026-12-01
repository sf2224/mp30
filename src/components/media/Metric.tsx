import { INDICATOR_ICON } from "@/components/icons";
import type { Level } from "@/lib/schema";
import { INDICATOR, LEVEL_LABEL, LEVEL_SHORT, LEVEL_STEPS, type IndicatorKey } from "@/lib/text";

/**
 * Ring gauge: three arcs, filled one per level step (low 1, medium 2, high 3).
 * The icon sits in the middle; the level is also written as text, so colour is never the only signal.
 */
export function Gauge({ level, size = 48, children }: { level: Level; size?: number; children?: React.ReactNode }) {
  const steps = LEVEL_STEPS[level];
  const r = 20, c = 2 * Math.PI * r, seg = c / 3, gap = 9;
  return (
    <span className={`gauge gauge--${level}`} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 48 48" width={size} height={size}>
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx="24" cy="24" r={r}
            fill="none"
            strokeWidth="4.5"
            strokeLinecap="round"
            className={i < steps ? "gauge__on" : "gauge__off"}
            strokeDasharray={`${seg - gap} ${c - seg + gap}`}
            strokeDashoffset={-(c * 0.75 + i * seg + gap / 2)}
            style={{ ["--i" as string]: i }}
          />
        ))}
      </svg>
      {children ? <span className="gauge__icon">{children}</span> : null}
    </span>
  );
}

/** Three-step pill track for single indicators. */
export function LevelBar({ level }: { level: Level }) {
  const steps = LEVEL_STEPS[level];
  return (
    <span className={`level-bar level-bar--${level}`} aria-hidden="true">
      {[1, 2, 3].map((i) => (
        <span key={i} className={i <= steps ? "is-on" : undefined} />
      ))}
    </span>
  );
}

export function Metric({ k, level, full = false }: { k: IndicatorKey; level: Level; full?: boolean }) {
  const Icon = INDICATOR_ICON[k];
  return (
    <div className={`metric metric--${level}${full ? " metric--full" : ""}`}>
      <Gauge level={level} size={full ? 104 : 46}>
        <Icon size={full ? 40 : 20} />
      </Gauge>
      <span className="metric__text">
        <span className="metric__name">{full ? INDICATOR[k].full : INDICATOR[k].short}</span>
        <span className="metric__level">{full ? LEVEL_LABEL[level] : LEVEL_SHORT[level]}</span>
      </span>
      <span className="sr-only">{`${INDICATOR[k].full}: ${LEVEL_LABEL[level]}`}</span>
    </div>
  );
}

export function MetricsRow({ levels }: { levels: [Level, Level, Level] | null }) {
  if (!levels) {
    return (
      <div className="metrics metrics--pending">
        <span className="metrics__icons" aria-hidden="true">
          {(["transparency", "standards", "ethics"] as const).map((k) => {
            const Icon = INDICATOR_ICON[k];
            return <span key={k}><Icon size={16} /></span>;
          })}
        </span>
        <span>Оцінки показників уточнюються</span>
      </div>
    );
  }
  return (
    <div className="metrics">
      <Metric k="transparency" level={levels[0]} />
      <Metric k="standards" level={levels[1]} />
      <Metric k="ethics" level={levels[2]} />
    </div>
  );
}
