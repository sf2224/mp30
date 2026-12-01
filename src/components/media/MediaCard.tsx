"use client";

import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { WhiteListMark } from "@/components/icons";
import { MEDIA_TYPE_SHORT } from "@/lib/text";
import { MediaLogo } from "./MediaLogo";
import { MetricsRow } from "./Metric";
import type { ClientItem } from "./types";

/** Whole card opens the profile (the "Докладніше" button stretches over it); the site link sits above. */
export function MediaCard({ m, regionName, onOpen }: { m: ClientItem; regionName: string | null; onOpen: (slug: string) => void }) {
  const where = m.coverage === "national" ? "Загальнонаціональне" : regionName;
  return (
    <article className="mcard" aria-labelledby={`mc-${m.id}`}>
      <div className="mcard__top">
        <MediaLogo src={m.logo} name={m.name} size={60} />
        <div className="mcard__title">
          <h3 id={`mc-${m.id}`} className="mcard__name">{m.name}</h3>
          <ul className="tags" aria-label="Про медіа">
            <li className={`tag tag--${m.type}`}>{MEDIA_TYPE_SHORT[m.type]}</li>
            {where ? <li className="tag tag--soft">{where}</li> : null}
            {m.wl ? (
              <li className="tag tag--gold" title="Медіа також входить до актуального Білого списку ІМІ">
                <WhiteListMark size={16} color="#a87912" /> Білий список
              </li>
            ) : null}
          </ul>
        </div>
      </div>
      <MetricsRow levels={m.levels} />
      <div className="mcard__actions">
        <button type="button" className="btn-ink btn-ink--sm mcard__more" onClick={() => onOpen(m.slug)} aria-describedby={`mc-${m.id}`}>
          Докладніше
        </button>
        {m.site ? (
          <a className="mcard__site" href={m.site} target="_blank" rel="noopener nofollow">
            <span className="mcard__domain">{m.domain}</span>
            <span className="go go--sm"><ArrowUpRight size={16} weight="bold" aria-hidden /></span>
            <span className="sr-only">Перейти на сайт {m.name} (нова вкладка)</span>
          </a>
        ) : null}
      </div>
    </article>
  );
}
