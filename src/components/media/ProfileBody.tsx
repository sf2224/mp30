"use client";

import { Sep } from "@/components/ui/Sep";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LinkSimple, Check, Flag } from "@phosphor-icons/react/dist/ssr";
import { WhiteListMark } from "@/components/icons";
import { WaveStamp } from "@/components/WaveMedal";
import type { Assessment, Media, Membership, Region, Wave } from "@/lib/schema";
import { COVERAGE_LABEL, domainOf, formatDate, formatPeriod, INDICATOR, LEVEL_LABEL, MEDIA_TYPE_LABEL, shortPeriod } from "@/lib/text";
import { BASE } from "@/lib/paths";
import { MediaLogo } from "./MediaLogo";
import { LevelBar, Metric } from "./Metric";
import { WaveHistory } from "./WaveHistory";

export type ProfileData = {
  media: Pick<Media, "id" | "slug" | "name" | "description" | "websiteUrl" | "logo" | "mediaType" | "coverage" | "primaryRegionId" | "locality" | "foundedYear" | "publicSocialLinks" | "updatedAt" | "mapStatus" | "editorialPolicyUrl" | "ownershipInfoUrl" | "contactsUrl" | "advertisingPolicyUrl" | "correctionsPolicyUrl">;
  memberships: Membership[];
  assessment: Assessment | null;
  whiteList: boolean;
};
export type ProfileContext = {
  waves: Wave[];
  currentWaveId: string;
  regions: Pick<Region, "id" | "name">[];
  methodology: { versions: { id: string; version: string; title: string; sourceUrl: string }[] };
  demo: boolean;
  reportEmail: string;
  whiteListUrl: string;
};

export function ProfileBody({ data, ctx, headingId, asPage = false }: { data: ProfileData; ctx: ProfileContext; headingId: string; asPage?: boolean }) {
  const { media: m, assessment: a } = data;
  const region = ctx.regions.find((r) => r.id === m.primaryRegionId);
  const wave = ctx.waves.find((w) => w.id === ctx.currentWaveId)!;
  const assessedWave = a ? ctx.waves.find((w) => w.id === a.waveId) : null;
  const method = a?.methodologyVersionId ? ctx.methodology.versions.find((v) => v.id === a.methodologyVersionId) : ctx.methodology.versions.find((v) => v.id === wave.methodologyVersionId);
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? `${window.location.origin}${BASE}/media/${m.slug}/` : `${BASE}/media/${m.slug}/`;
  const isDemoAssessment = a?.sourceReference === "Демонстраційні дані";
  const domain = domainOf(m.websiteUrl);
  const extraLinks = [
    ["Редакційна політика", m.editorialPolicyUrl], ["Контакти редакції", m.contactsUrl], ["Інформація про власність", m.ownershipInfoUrl],
    ["Політика маркування реклами", m.advertisingPolicyUrl], ["Політика виправлення помилок", m.correctionsPolicyUrl],
  ].filter((x): x is [string, string] => Boolean(x[1]));

  const copy = async () => {
    try {
      if (navigator.share && window.matchMedia("(pointer: coarse)").matches) await navigator.share({ title: m.name, url });
      else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    } catch { /* user cancelled */ }
  };

  return (
    <div className={`profile${asPage ? " profile--page" : ""}`}>
      <header className="profile__head">
        <MediaLogo src={m.logo} name={m.name} size={asPage ? 96 : 72} />
        <div className="profile__titles">
          {asPage ? <h1 id={headingId} className="display profile__name">{m.name}</h1> : <h2 id={headingId} className="display profile__name">{m.name}</h2>}
          <p className="profile__meta">
            {MEDIA_TYPE_LABEL[m.mediaType]}<Sep />{m.coverage === "national" ? "Загальнонаціональне" : region?.name ?? "Регіон уточнюється"}
            {m.locality && m.coverage !== "national" ? `, ${m.locality}` : ""}
          </p>
          <div className="profile__status">
            {m.mapStatus === "active" ? <WaveStamp number={wave.number} label={`на Мапі, ${shortPeriod(wave.periodLabel)}`} /> : null}
            {data.whiteList ? (
              <a className="wl-badge wl-badge--link" href={ctx.whiteListUrl} target="_blank" rel="noopener" title="Медіа також входить до актуального Списку прозорих і відповідальних медіа Інституту масової інформації">
                <WhiteListMark size={16} /> Білий список ІМІ <ArrowUpRight size={12} aria-hidden />
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {m.mapStatus !== "active" ? (
        <p className="notice">Медіа було представлене в попередніх хвилях Мапи рекомендованих медіа, але не входить до актуального переліку</p>
      ) : null}

      <div className="profile__actions">
        {m.websiteUrl ? (
          <a className="btn btn--primary" href={m.websiteUrl} target="_blank" rel="noopener nofollow">
            Перейти на сайт <ArrowUpRight size={16} aria-hidden />
            <span className="sr-only">(нова вкладка)</span>
          </a>
        ) : null}
        <button type="button" className="btn btn--secondary" onClick={copy}>
          {copied ? <Check size={16} aria-hidden /> : <LinkSimple size={16} aria-hidden />}
          {copied ? "Посилання скопійовано" : "Скопіювати посилання"}
        </button>
        {!asPage ? <Link className="btn btn--ghost" href={`/media/${m.slug}/`}>Сторінка медіа</Link> : null}
      </div>

      <dl className="profile__facts">
        <div><dt>Тип медіа</dt><dd>{MEDIA_TYPE_LABEL[m.mediaType]}</dd></div>
        <div><dt>Масштаб</dt><dd>{m.coverage ? COVERAGE_LABEL[m.coverage] : "Уточнюється"}</dd></div>
        <div><dt>Регіон</dt><dd>{region?.name ?? "—"}</dd></div>
        {m.foundedYear ? <div><dt>Рік заснування</dt><dd className="num">{m.foundedYear}</dd></div> : null}
        {domain ? <div><dt>Сайт</dt><dd><a className="link" href={m.websiteUrl!} target="_blank" rel="noopener nofollow">{domain}</a></dd></div> : null}
      </dl>

      {m.description ? (
        <div className="profile__desc">
          {m.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      ) : null}

      <section className="profile__section" aria-labelledby={`${headingId}-a`}>
        <div className="profile__section-head">
          <h3 id={`${headingId}-a`} className="display">Результати оцінювання</h3>
          {isDemoAssessment ? <p className="demo-tag">Демонстраційні дані</p> : null}
        </div>
        {a ? (
          <div className="assess">
            {(["transparency", "standards", "ethics"] as const).map((k) => {
              const items = a.indicators.filter((x) => x.group === k);
              return (
                <div key={k} className="assess__block">
                  <Metric k={k} level={a[k]} full />
                  {items.length ? (
                    <ul className="assess__list">
                      {items.map((x) => (
                        <li key={x.key}>
                          <span>{x.label}</span>
                          <span className="assess__lvl"><LevelBar level={x.level} />{LEVEL_LABEL[x.level]}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="assess assess--empty">
            {(["transparency", "standards", "ethics"] as const).map((k) => <Metric key={k} k={k} level="not_assessed" full />)}
            <p className="assess__note">Деталізовані результати за показниками ще не імпортовані. Включення до Мапи означає, що медіа пройшло експертне оцінювання за методологією {method ? `(${method.version})` : ""}.</p>
          </div>
        )}
      </section>

      <WaveHistory waves={ctx.waves} memberships={data.memberships} currentWaveId={ctx.currentWaveId} demo={ctx.demo} />

      {extraLinks.length || m.publicSocialLinks.length ? (
        <section className="profile__section" aria-labelledby={`${headingId}-l`}>
          <h3 id={`${headingId}-l`} className="display">Відкритість редакції</h3>
          <ul className="profile__links">
            {extraLinks.map(([label, href]) => (
              <li key={label}><a className="link" href={href} target="_blank" rel="noopener nofollow">{label}</a></li>
            ))}
            {m.publicSocialLinks.map((s) => (
              <li key={s.url}><a className="link" href={s.url} target="_blank" rel="noopener nofollow">{s.network}</a></li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="profile__section profile__monitoring" aria-labelledby={`${headingId}-m`}>
        <h3 id={`${headingId}-m`} className="display">Про моніторинг</h3>
        <dl className="profile__facts profile__facts--small">
          <div><dt>Хвиля</dt><dd>{(assessedWave ?? wave).title}, {(assessedWave ?? wave).periodLabel}</dd></div>
          <div><dt>Період оцінювання</dt><dd>{formatPeriod((assessedWave ?? wave).periodStart, (assessedWave ?? wave).periodEnd) ?? "—"}</dd></div>
          <div><dt>Версія методології</dt><dd>{method ? <a className="link" href={method.sourceUrl} target="_blank" rel="noopener">{method.version}</a> : "—"}</dd></div>
          <div><dt>Джерело</dt><dd>Експертний моніторинг ІМІ та «Детектора медіа»</dd></div>
          <div><dt>Профіль оновлено</dt><dd>{formatDate(m.updatedAt)}</dd></div>
        </dl>
        <a className="profile__report" href={`mailto:${ctx.reportEmail}?subject=${encodeURIComponent("Неточність у профілі: " + m.name)}&body=${encodeURIComponent(url + "\n\n")}`}>
          <Flag size={16} aria-hidden /> Повідомити про неточність
        </a>
      </section>
    </div>
  );
}
