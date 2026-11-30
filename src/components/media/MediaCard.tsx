"use client";

import { Sep } from "@/components/ui/Sep";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { WhiteListMark } from "@/components/icons";
import { MEDIA_TYPE_SHORT } from "@/lib/text";
import { MediaLogo } from "./MediaLogo";
import { MetricsRow } from "./Metric";
import type { ClientItem } from "./types";

export function MediaCard({ m, regionName, onOpen }: { m: ClientItem; regionName: string | null; onOpen: (slug: string) => void }) {
  const where = m.coverage === "national" ? "Загальнонаціональне" : regionName;
  return (
    <article className="media-card" aria-labelledby={`mc-${m.id}`}>
      <div className="media-card__head">
        <MediaLogo src={m.logo} name={m.name} size={48} />
        <div className="media-card__title">
          <h3 id={`mc-${m.id}`} className="media-card__name">{m.name}</h3>
          <p className="media-card__meta">
            {MEDIA_TYPE_SHORT[m.type]}
            {where ? <><Sep />{where}</> : null}
          </p>
        </div>
      </div>
      {m.wl ? (
        <p className="wl-badge" title="Медіа також входить до актуального Списку прозорих і відповідальних медіа Інституту масової інформації">
          <WhiteListMark size={16} />
          <span>Білий список ІМІ</span>
          <span className="sr-only">: медіа також входить до актуального Списку прозорих і відповідальних медіа Інституту масової інформації</span>
        </p>
      ) : null}
      <MetricsRow levels={m.levels} />
      <div className="media-card__actions">
        <button type="button" className="btn btn--secondary btn--sm" onClick={() => onOpen(m.slug)} aria-describedby={`mc-${m.id}`}>
          Докладніше
        </button>
        {m.site ? (
          <a className="media-card__site" href={m.site} target="_blank" rel="noopener nofollow">
            <span className="media-card__domain">{m.domain}</span>
            <ArrowUpRight size={14} aria-hidden />
            <span className="sr-only">Перейти на сайт {m.name} (нова вкладка)</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
