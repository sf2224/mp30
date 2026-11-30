"use client";

import { useMemo, useState } from "react";
import { Plus } from "@phosphor-icons/react/dist/ssr";
import { useAdmin } from "./store";
import type { View } from "./AdminApp";
import { MEDIA_TYPE_SHORT, normalize } from "@/lib/text";
import { search } from "@/lib/search";

export const PUB_LABEL: Record<string, string> = { draft: "Чернетка", published: "Опубліковано", hidden: "Приховано", archived: "Архів" };
export const MAP_LABEL: Record<string, string> = { active: "На Мапі", inactive: "Не в актуальній хвилі", pending_review: "Очікує оцінювання", unknown: "Уточнюється" };

export function MediaList({ go }: { go: (v: View) => void }) {
  const { data, can } = useAdmin();
  const [q, setQ] = useState("");
  const [pub, setPub] = useState("all");
  const [map, setMap] = useState("all");
  const [region, setRegion] = useState("");
  const [gap, setGap] = useState("");
  const rows = useMemo(() => {
    if (!data) return [];
    const items = data.media.map((m) => ({ ...m, q: normalize([m.name, ...m.alternativeNames, m.slug, m.websiteUrl ?? "", m.locality ?? ""].join(" ")) }));
    return search(items, q).filter((m) =>
      (pub === "all" || m.publicationStatus === pub) && (map === "all" || m.mapStatus === map) && (!region || m.primaryRegionId === region) &&
      (!gap || (gap === "logo" && !m.logo) || (gap === "site" && !m.websiteUrl) || (gap === "desc" && !m.description) || (gap === "year" && !m.foundedYear)),
    );
  }, [data, q, pub, map, region, gap]);
  if (!data) return null;
  const regionName = new Map(data.regions.map((r) => [r.id, r.shortName]));
  return (
    <div className="adm-page">
      <header className="adm-page__head adm-page__head--row">
        <div>
          <h1 className="display">Медіа</h1>
          <p className="adm-muted">{rows.length} з {data.media.length}</p>
        </div>
        {can("edit") ? <button type="button" className="btn btn--primary" onClick={() => go({ name: "edit", id: null })}><Plus size={16} aria-hidden /> Нове медіа</button> : null}
      </header>
      <div className="adm-filters">
        <input className="adm-input" type="search" placeholder="Назва, slug, сайт, місто" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Пошук медіа" />
        <select className="adm-input" value={pub} onChange={(e) => setPub(e.target.value)} aria-label="Статус публікації">
          <option value="all">Усі статуси публікації</option>
          {Object.entries(PUB_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="adm-input" value={map} onChange={(e) => setMap(e.target.value)} aria-label="Участь у Мапі">
          <option value="all">Будь-яка участь</option>
          {Object.entries(MAP_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className="adm-input" value={region} onChange={(e) => setRegion(e.target.value)} aria-label="Область">
          <option value="">Усі області</option>
          {data.regions.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
        <select className="adm-input" value={gap} onChange={(e) => setGap(e.target.value)} aria-label="Неповні дані">
          <option value="">Повнота даних</option>
          <option value="logo">Без логотипа</option>
          <option value="site">Без сайту</option>
          <option value="desc">Без опису</option>
          <option value="year">Без року заснування</option>
        </select>
      </div>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead><tr><th>Назва</th><th>Тип</th><th>Область</th><th>Публікація</th><th>Участь</th></tr></thead>
          <tbody>
            {rows.slice(0, 400).map((m) => (
              <tr key={m.id} onClick={() => go({ name: "edit", id: m.id })} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && go({ name: "edit", id: m.id })}>
                <td><span className="adm-name">{m.name}</span><span className="adm-sub">{m.slug}</span></td>
                <td>{MEDIA_TYPE_SHORT[m.mediaType]}</td>
                <td>{m.coverage === "national" ? "Загальнонац." : m.primaryRegionId ? regionName.get(m.primaryRegionId) : "—"}</td>
                <td><span className={`adm-pill adm-pill--${m.publicationStatus}`}>{PUB_LABEL[m.publicationStatus]}</span></td>
                <td><span className={`adm-pill adm-pill--${m.mapStatus}`}>{MAP_LABEL[m.mapStatus]}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
