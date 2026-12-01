"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, LinkSimple, Check, Flag } from "@phosphor-icons/react/dist/ssr";
import { WhiteListMark } from "@/components/icons";
import type { Assessment, Media, Membership, Region, Wave } from "@/lib/schema";
import { COVERAGE_LABEL, domainOf, formatDate, formatPeriod, LEVEL_LABEL, MEDIA_TYPE_LABEL, shortPeriod } from "@/lib/text";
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

  const where = m.coverage === "national" ? "Загальнонаціональне" : region?.name ?? "Регіон уточнюється";
  const TONE = { transparency: "blue", standards: "violet", ethics: "green" } as const;

  return (
    <div className={`profile${asPage ? " profile--page" : ""}`}>
      <header className={`pblock pblock--hero pblock--${m.mediaType}`}>
        <svg className="pblock__rings" viewBox="0 0 400 400" aria-hidden="true">
          <circle cx="200" cy="200" r="150" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="160 34 40 34 220 34 90 34 200 94" />
          <circle cx="200" cy="200" r="192" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="0.1 14" />
        </svg>
        <div className="pblock__hero-top">
          <span className="pblock__logo"><MediaLogo src={m.logo} name={m.name} size={asPage ? 104 : 88} /></span>
          <div className="pblock__titles">
            {asPage ? <h1 id={headingId} className="display profile__name">{m.name}</h1> : <h2 id={headingId} className="display profile__name">{m.name}</h2>}
            <ul className="tags tags--light" aria-label="Про медіа">
              <li className="tag">{MEDIA_TYPE_LABEL[m.mediaType]}</li>
              <li className="tag">{where}</li>
              {m.locality && m.coverage !== "national" ? <li className="tag">{m.locality}</li> : null}
            </ul>
          </div>
        </div>
        <div className="pblock__badges">
          {m.mapStatus === "active" ? (
            <span className="tag tag--wave">
              <span className="tag__n num">{wave.number}</span>
              На Мапі з хвилею {wave.number}, {shortPeriod(wave.periodLabel)}
            </span>
          ) : null}
          {data.whiteList ? (
            <a className="tag tag--gold tag--link" href={ctx.whiteListUrl} target="_blank" rel="noopener" title="Медіа також входить до актуального Білого списку ІМІ">
              <WhiteListMark size={18} /> Білий список ІМІ <ArrowUpRight size={14} weight="bold" aria-hidden />
              <span className="sr-only">(нова вкладка)</span>
            </a>
          ) : null}
        </div>
        <div className="profile__actions">
          {m.websiteUrl ? (
            <a className="btn-white" href={m.websiteUrl} target="_blank" rel="noopener nofollow">
              Перейти на сайт <ArrowUpRight size={18} weight="bold" aria-hidden />
              <span className="sr-only">(нова вкладка)</span>
            </a>
          ) : null}
          <button type="button" className="btn-glass" onClick={copy}>
            {copied ? <Check size={18} weight="bold" aria-hidden /> : <LinkSimple size={18} weight="bold" aria-hidden />}
            {copied ? "Посилання скопійовано" : "Скопіювати посилання"}
          </button>
          {!asPage ? <Link className="btn-glass" href={`/media/${m.slug}/`}>Сторінка медіа</Link> : null}
        </div>
      </header>

      {m.mapStatus !== "active" ? (
        <p className="pblock pblock--notice">Медіа було представлене в попередніх хвилях Мапи рекомендованих медіа, але не входить до актуального переліку</p>
      ) : null}

      <div className="profile__grid">
        <dl className="pblock pblock--facts">
          <div><dt>Тип медіа</dt><dd>{MEDIA_TYPE_LABEL[m.mediaType]}</dd></div>
          <div><dt>Масштаб</dt><dd>{m.coverage ? COVERAGE_LABEL[m.coverage] : "Уточнюється"}</dd></div>
          <div><dt>Регіон</dt><dd>{region?.name ?? "Не вказано"}</dd></div>
          {m.foundedYear ? <div><dt>Рік заснування</dt><dd className="num">{m.foundedYear}</dd></div> : null}
          {domain ? <div className="pblock__wide"><dt>Сайт</dt><dd><a className="link" href={m.websiteUrl!} target="_blank" rel="noopener nofollow">{domain}</a></dd></div> : null}
        </dl>

        {m.description ? (
          <div className="pblock pblock--desc">
            <h3 className="pblock__title display">Про редакцію</h3>
            {m.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
          </div>
        ) : null}
      </div>

      <section className="pblock pblock--plain" aria-labelledby={`${headingId}-a`}>
        <div className="pblock__head">
          <h3 id={`${headingId}-a`} className="pblock__title display">Результати оцінювання</h3>
          {isDemoAssessment ? <p className="demo-tag">Демонстраційні дані</p> : null}
        </div>
        {a ? (
          <div className="assess">
            {(["transparency", "standards", "ethics"] as const).map((k) => {
              const items = a.indicators.filter((x) => x.group === k);
              return (
                <div key={k} className={`assess__block assess__block--${TONE[k]}`}>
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
          <>
            <div className="assess">
              {(["transparency", "standards", "ethics"] as const).map((k) => (
                <div key={k} className={`assess__block assess__block--${TONE[k]}`}><Metric k={k} level="not_assessed" full /></div>
              ))}
            </div>
            <p className="assess__note">Деталізовані результати за показниками ще не імпортовані. Включення до Мапи означає, що медіа пройшло експертне оцінювання за методологією{method ? ` ${method.version}` : ""}.</p>
          </>
        )}
      </section>

      <WaveHistory waves={ctx.waves} memberships={data.memberships} currentWaveId={ctx.currentWaveId} demo={ctx.demo} />

      <div className="profile__grid">
        {extraLinks.length || m.publicSocialLinks.length ? (
          <section className="pblock pblock--plain" aria-labelledby={`${headingId}-l`}>
            <h3 id={`${headingId}-l`} className="pblock__title display">Відкритість редакції</h3>
            <ul className="linkpills">
              {extraLinks.map(([label, href]) => (
                <li key={label}><a href={href} target="_blank" rel="noopener nofollow">{label}<ArrowUpRight size={14} weight="bold" aria-hidden /></a></li>
              ))}
              {m.publicSocialLinks.map((s) => (
                <li key={s.url}><a href={s.url} target="_blank" rel="noopener nofollow">{s.network}<ArrowUpRight size={14} weight="bold" aria-hidden /></a></li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="pblock pblock--paper" aria-labelledby={`${headingId}-m`}>
          <h3 id={`${headingId}-m`} className="pblock__title display">Про моніторинг</h3>
          <dl className="minifacts">
            <div><dt>Хвиля</dt><dd>{(assessedWave ?? wave).title}, {(assessedWave ?? wave).periodLabel}</dd></div>
            <div><dt>Період оцінювання</dt><dd>{formatPeriod((assessedWave ?? wave).periodStart, (assessedWave ?? wave).periodEnd) ?? "Уточнюється"}</dd></div>
            <div><dt>Версія методології</dt><dd>{method ? <a className="link" href={method.sourceUrl} target="_blank" rel="noopener">{method.version}</a> : "Уточнюється"}</dd></div>
            <div><dt>Джерело</dt><dd>Експертний моніторинг ІМІ та «Детектора медіа»</dd></div>
            <div><dt>Профіль оновлено</dt><dd>{formatDate(m.updatedAt)}</dd></div>
          </dl>
          <a className="btn-line btn-line--sm" href={`mailto:${ctx.reportEmail}?subject=${encodeURIComponent("Неточність у профілі: " + m.name)}&body=${encodeURIComponent(url + "\n\n")}`}>
            <Flag size={16} weight="bold" aria-hidden /> Повідомити про неточність
          </a>
        </section>
      </div>
    </div>
  );
}
