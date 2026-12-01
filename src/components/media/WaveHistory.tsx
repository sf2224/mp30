"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { WaveMedal } from "@/components/WaveMedal";
import { summarize } from "@/lib/history";
import type { Membership, Wave } from "@/lib/schema";
import { formatDate, formatPeriod, plural } from "@/lib/text";

const STATUS_TEXT: Record<Membership["status"], string> = {
  included: "Участь підтверджено",
  not_selected: "Не в переліку цієї хвилі",
  not_assessed: "Не оцінювалося",
  unknown: "Дані уточнюються",
  pending: "Очікує результатів",
};

/**
 * Historical membership badges and timeline in one component: medallions sit on a line,
 * gold between consecutive confirmed waves, dashed where data is missing or participation paused.
 */
export function WaveHistory({ waves, memberships, currentWaveId, demo }: { waves: Wave[]; memberships: Membership[]; currentWaveId: string; demo: boolean }) {
  const h = summarize(waves, memberships, currentWaveId);
  const [openId, setOpenId] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const uid = useId();
  const isDemo = demo && memberships.some((m) => m.sourceReference === "Демонстраційні дані");

  useEffect(() => {
    if (!openId) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !root.current?.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => { document.removeEventListener("mousedown", close); document.removeEventListener("keydown", close); };
  }, [openId]);

  return (
    <section className="pblock pblock--gold history" aria-labelledby={`${uid}-t`} ref={root}>
      <div className="history__head">
        <h3 id={`${uid}-t`} className="pblock__title display">Історія участі в Мапі</h3>
        <p className="history__sub">Історія включення медіа до Мапи за результатами незалежного експертного оцінювання</p>
        {isDemo ? <p className="demo-tag">Демонстраційні дані</p> : null}
      </div>

      {h.phrases.length ? (
        <ul className="history__facts">
          {h.phrases.map((p) => <li key={p}>{p}</li>)}
        </ul>
      ) : null}

      <ol className="history__track">
        {h.cells.map((c, i) => {
          const next = h.cells[i + 1];
          const linkGold = c.status === "included" && next?.status === "included";
          const open = openId === c.wave.id;
          const period = formatPeriod(c.wave.periodStart, c.wave.periodEnd);
          return (
            <li key={c.wave.id} className={`history__item history__item--${c.status}${c.wave.id === currentWaveId ? " is-current" : ""}`}>
              {next ? <span className={`history__link${linkGold ? " is-gold" : ""}`} aria-hidden="true" /> : null}
              <button
                type="button"
                className="history__medal"
                aria-expanded={open}
                aria-controls={`${uid}-${c.wave.id}`}
                onClick={() => setOpenId(open ? null : c.wave.id)}
              >
                <WaveMedal number={c.wave.number} status={c.status} size={64} />
                <span className="sr-only">{`${c.wave.title}, ${c.wave.periodLabel}: ${STATUS_TEXT[c.status]}`}</span>
              </button>
              <span className="history__year num" aria-hidden="true">{c.wave.year}</span>
              <span className="history__period" aria-hidden="true">{c.wave.periodLabel.replace(/\s*\d{4}$/, "").replace(" півріччя", " півр.") || "рік"}</span>
              {open ? (
                <div id={`${uid}-${c.wave.id}`} className="history__pop" role="dialog" aria-label={c.wave.title}>
                  <p className="history__pop-title display">{c.wave.title}</p>
                  <p className="history__pop-sub">{c.wave.periodLabel}</p>
                  <dl>
                    {period ? (<><dt>Період моніторингу</dt><dd>{period}</dd></>) : null}
                    <dt>Результати оприлюднено</dt>
                    <dd>{formatDate(c.wave.publishedAt, c.wave.publishedAtPrecision)}</dd>
                    {c.wave.officialCount ? (<><dt>Медіа на Мапі</dt><dd className="num">{c.wave.officialCount}</dd></>) : null}
                    <dt>Статус</dt>
                    <dd>{STATUS_TEXT[c.status]}</dd>
                  </dl>
                  {c.wave.sourceUrl ? (
                    <a className="link" href={c.wave.sourceUrl} target="_blank" rel="noopener">
                      Офіційні результати хвилі <ArrowUpRight size={14} aria-hidden style={{ display: "inline" }} />
                    </a>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      <p className="history__note">
        {h.completedWaves} {plural(h.completedWaves, "оприлюднена хвиля", "оприлюднені хвилі", "оприлюднених хвиль")}.
        {h.hasUnknown ? " Сірий контур означає, що підтверджених даних про цю хвилю немає; це не означає відсутності медіа на Мапі." : ""}
        {" "}Відсутність відзнаки не свідчить про низьку якість медіа.
      </p>
    </section>
  );
}
