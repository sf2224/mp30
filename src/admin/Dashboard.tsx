"use client";

import { useAdmin } from "./store";
import type { View } from "./AdminApp";
import { MEDIA_TYPE_LABEL, formatDate } from "@/lib/text";
import { MEDIA_TYPES } from "@/lib/schema";

export function Dashboard({ go }: { go: (v: View) => void }) {
  const { data } = useAdmin();
  if (!data) return null;
  const { media, waves, assessments, audit, regions } = data;
  const cur = waves.waves.find((w) => w.id === waves.currentWaveId);
  const pub = media.filter((m) => m.publicationStatus === "published");
  const active = pub.filter((m) => m.mapStatus === "active");
  const approved = new Set(assessments.filter((a) => a.approvalStatus === "approved" && a.waveId === waves.currentWaveId).map((a) => a.mediaId));
  const noLogo = active.filter((m) => !m.logo);
  const incomplete = active.filter((m) => !m.websiteUrl || !m.description || !m.foundedYear || !m.coverage);
  const noAssess = active.filter((m) => !approved.has(m.id));
  const byRegion = regions.map((r) => ({ r, n: active.filter((m) => m.primaryRegionId === r.id).length })).sort((a, b) => b.n - a.n);
  const max = Math.max(...byRegion.map((x) => x.n), 1);

  return (
    <div className="adm-page">
      <header className="adm-page__head">
        <h1 className="display">Огляд</h1>
        <p className="adm-muted">Поточна хвиля: {cur ? `${cur.title}, ${cur.periodLabel}, результати ${formatDate(cur.publishedAt)}` : "не визначено"}</p>
      </header>

      <div className="adm-stats">
        <div><p>На Мапі зараз</p><strong className="num">{active.length}</strong></div>
        <div><p>Опубліковано</p><strong className="num">{pub.length}</strong></div>
        <div><p>Чернетки</p><strong className="num">{media.filter((m) => m.publicationStatus === "draft").length}</strong></div>
        <div><p>Приховано</p><strong className="num">{media.filter((m) => m.publicationStatus === "hidden").length}</strong></div>
        <div><p>Архів</p><strong className="num">{media.filter((m) => m.publicationStatus === "archived").length}</strong></div>
      </div>

      <div className="adm-grid">
        <section className="adm-card">
          <h2>Потребують уваги</h2>
          <ul className="adm-todo">
            <li><span>Без логотипа</span><strong className="num">{noLogo.length}</strong></li>
            <li><span>Неповний профіль (сайт, опис, рік або масштаб)</span><strong className="num">{incomplete.length}</strong></li>
            <li><span>Без затвердженої оцінки в поточній хвилі</span><strong className="num">{noAssess.length}</strong></li>
          </ul>
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => go({ name: "media" })}>Відкрити перелік</button>
        </section>
        <section className="adm-card">
          <h2>За типами</h2>
          <ul className="adm-todo">
            {MEDIA_TYPES.map((t) => <li key={t}><span>{MEDIA_TYPE_LABEL[t]}</span><strong className="num">{active.filter((m) => m.mediaType === t).length}</strong></li>)}
            <li><span>Загальнонаціональні</span><strong className="num">{active.filter((m) => m.coverage === "national").length}</strong></li>
          </ul>
        </section>
        <section className="adm-card adm-card--wide">
          <h2>За областями</h2>
          <ul className="adm-bars">
            {byRegion.map(({ r, n }) => (
              <li key={r.id}><span>{r.shortName}</span><span className="adm-bars__bar"><i style={{ width: `${(n / max) * 100}%` }} /></span><strong className="num">{n}</strong></li>
            ))}
          </ul>
        </section>
        <section className="adm-card adm-card--wide">
          <h2>Останні зміни</h2>
          {audit.length ? (
            <ul className="adm-log">
              {audit.slice(0, 8).map((a) => (
                <li key={a.id}><time>{new Date(a.at).toLocaleString("uk-UA")}</time><span>{a.actor}</span><span>{a.summary}</span></li>
              ))}
            </ul>
          ) : <p className="adm-muted">Змін через робочий простір ще не було. Початкові дані імпортовано скриптом міграції.</p>}
        </section>
      </div>
    </div>
  );
}
