"use client";

import { Sep } from "@/components/ui/Sep";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { MagnifyingGlass, ArrowUpRight, X } from "@phosphor-icons/react/dist/ssr";
import { search } from "@/lib/search";
import { MEDIA_TYPE_SHORT, plural } from "@/lib/text";
import { WhiteListMark } from "./icons";
import type { MediaType } from "@/lib/schema";

type MapItem = { id: string; slug: string; name: string; type: MediaType; region: string | null; domain: string | null; wl: boolean; q: string };
type WhiteItem = { id: string; name: string; domain: string | null; q: string };

/** One search over both projects. Results stay in separate groups so their statuses never mix. */
export function HomeSearch({ mapItems, whiteOnly, regions, whiteListUrl }: { mapItems: MapItem[]; whiteOnly: WhiteItem[]; regions: { id: string; name: string }[]; whiteListUrl: string }) {
  const [q, setQ] = useState("");
  const id = useId();
  const regionName = useMemo(() => new Map(regions.map((r) => [r.id, r.name])), [regions]);
  const active = q.trim().length >= 2;
  const onMap = useMemo(() => (active ? search(mapItems, q) : []), [active, mapItems, q]);
  const onWhite = useMemo(() => (active ? search(whiteOnly, q) : []), [active, whiteOnly, q]);
  const shown = onMap.slice(0, 6);

  return (
    <section className="home-search" aria-labelledby={`${id}-label`}>
      <label id={`${id}-label`} htmlFor={`${id}-input`} className="home-search__label display">Знайдіть медіа за назвою</label>
      <div className="search-field search-field--lg">
        <MagnifyingGlass size={20} aria-hidden className="search-field__icon" />
        <input
          id={`${id}-input`}
          type="search"
          inputMode="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Назва, сайт або місто"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          aria-describedby={`${id}-status`}
        />
        {q ? (
          <button type="button" className="icon-btn icon-btn--sm" onClick={() => setQ("")}>
            <X size={16} aria-hidden />
            <span className="sr-only">Очистити пошук</span>
          </button>
        ) : null}
      </div>
      <p id={`${id}-status`} className="sr-only" aria-live="polite">
        {active ? `Знайдено: на Мапі ${onMap.length}, лише в Білому списку ${onWhite.length}` : ""}
      </p>

      {active ? (
        <div className="home-search__results">
          <div className="home-search__group">
            <h3 className="home-search__group-title">
              На Мапі рекомендованих медіа <span className="num">{onMap.length}</span>
            </h3>
            {shown.length ? (
              <ul>
                {shown.map((m) => (
                  <li key={m.id}>
                    <Link href={`/media/${m.slug}/`} className="result-row">
                      <span className="result-row__name">
                        {m.name}
                        {m.wl ? <WhiteListMark size={16} title="Також у Білому списку ІМІ" /> : null}
                      </span>
                      <span className="result-row__meta">
                        {MEDIA_TYPE_SHORT[m.type]}
                        {m.region ? <><Sep />{regionName.get(m.region)}</> : null}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="home-search__empty">На Мапі не знайдено</p>
            )}
            {onMap.length > shown.length ? (
              <Link className="link home-search__more" href={`/map/?q=${encodeURIComponent(q)}`}>
                Усі {onMap.length} {plural(onMap.length, "результат", "результати", "результатів")} на мапі
              </Link>
            ) : null}
          </div>
          {onWhite.length ? (
            <div className="home-search__group home-search__group--white">
              <h3 className="home-search__group-title">
                <WhiteListMark size={16} /> Лише в Білому списку ІМІ
              </h3>
              <ul>
                {onWhite.map((w) => (
                  <li key={w.id}>
                    <a href={whiteListUrl} target="_blank" rel="noopener" className="result-row">
                      <span className="result-row__name">{w.name}</span>
                      <span className="result-row__meta">
                        Це медіа представлене в Білому списку ІМІ <ArrowUpRight size={14} aria-hidden />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
