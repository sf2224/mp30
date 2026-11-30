import { INDICATOR_ICON } from "@/components/icons";
import type { Level } from "@/lib/schema";
import { INDICATOR, LEVEL_LABEL, LEVEL_SHORT, LEVEL_STEPS, type IndicatorKey } from "@/lib/text";

/** Three-step bar plus text, so the level never depends on colour alone. */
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
  const name = full ? INDICATOR[k].full : INDICATOR[k].short;
  return (
    <div className={`metric metric--${level}`}>
      <Icon size={full ? 24 : 20} className="metric__icon" />
      <span className="metric__name">{name}</span>
      <LevelBar level={level} />
      <span className="metric__level">{full ? LEVEL_LABEL[level] : LEVEL_SHORT[level]}</span>
      <span className="sr-only">{`${INDICATOR[k].full}: ${LEVEL_LABEL[level]}`}</span>
    </div>
  );
}

export function MetricsRow({ levels }: { levels: [Level, Level, Level] | null }) {
  if (!levels) {
    return (
      <div className="metrics metrics--pending">
        {(["transparency", "standards", "ethics"] as const).map((k) => {
          const Icon = INDICATOR_ICON[k];
          return <Icon key={k} size={18} />;
        })}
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
