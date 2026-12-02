"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowsOutSimple, LinkSimple, Check, Laptop, Television, Radio, Detective, MapPin, GlobeHemisphereEast } from "@phosphor-icons/react/dist/ssr";
import { WhiteListMark } from "@/components/icons";
import type { Assessment, Media, Membership, Region, Wave } from "@/lib/schema";
import { domainOf, formatDate, formatPeriod, INDICATOR, LEVEL_LABEL, MEDIA_TYPE_LABEL, plural, shortPeriod } from "@/lib/text";
import { BASE } from "@/lib/paths";
import { MediaLogo } from "./MediaLogo";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { Gauge, LevelBar } from "./Metric";
import { INDICATOR_ICON } from "@/components/icons";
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
  const TypeIcon = { online: Laptop, tv: Television, radio: Radio, investigative: Detective }[m.mediaType] ?? Laptop;
  const published = ctx.waves.filter((w) => w.status !== "planned").sort((x, y) => x.number - y.number);
  const inWaves = new Set(data.memberships.filter((x) => x.status === "included").map((x) => x.waveId));
  const years = m.foundedYear ? new Date().getFullYear() - m.foundedYear : null;
  const tally = a ? { high: a.indicators.filter((x) => x.level === "high").length, medium: a.indicators.filter((x) => x.level === "medium").length, low: a.indicators.filter((x) => x.level === "low").length, total: a.indicators.length } : null;

  return (
    <div className={`profile${asPage ? " profile--page" : ""}`}>
      <header className={`pblock pblock--hero pblock--${m.mediaType}`}>
        <div className="pblock__hero-top">
          <span className="pblock__logo"><MediaLogo src={m.logo} name={m.name} size={asPage ? 112 : 96} /></span>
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
            wave.sourceUrl ? (
              <a className="tag tag--wave tag--link" href={wave.sourceUrl} target="_blank" rel="noopener" title="Результати хвилі на сайті ІМІ">
                <span className="tag__n num">{wave.number}</span>
                Хвиля {wave.number}, {shortPeriod(wave.periodLabel)}
                <ArrowUpRight size={12} weight="bold" aria-hidden /><span className="sr-only">(результати на сайті ІМІ, нова вкладка)</span>
              </a>
            ) : (
              <span className="tag tag--wave">
                <span className="tag__n num">{wave.number}</span>
                Хвиля {wave.number}, {shortPeriod(wave.periodLabel)}
              </span>
            )
          ) : null}
          {data.whiteList ? (
            <a className="tag tag--gold tag--link" href={ctx.whiteListUrl} target="_blank" rel="noopener" title="Медіа також входить до актуального Білого списку ІМІ">
              <WhiteListMark size={18} color="#a87912" /> Білий список ІМІ <ArrowUpRight size={14} weight="bold" aria-hidden />
              <span className="sr-only">(нова вкладка)</span>
            </a>
          ) : null}
        </div>
        <div className="profile__actions">
          {!asPage ? (
            <Link className="btn-white profile__page" href={`/media/${m.slug}/`}>
              <ArrowsOutSimple size={18} weight="bold" aria-hidden /> Сторінка медіа
            </Link>
          ) : null}
          {m.websiteUrl ? (
            <a className={asPage ? "btn-white" : "btn-glass"} href={m.websiteUrl} target="_blank" rel="noopener nofollow">
              {domain ?? "Перейти на сайт"} <ArrowUpRight size={18} weight="bold" aria-hidden />
              <span className="sr-only">(нова вкладка)</span>
            </a>
          ) : null}
          <button type="button" className={`profile__copy${copied ? " is-copied" : ""}`} onClick={copy} aria-label="Скопіювати посилання на профіль" title="Скопіювати посилання">
            {copied ? <Check size={20} weight="bold" aria-hidden /> : <LinkSimple size={20} weight="bold" aria-hidden />}
            <span className="profile__copy-tip" aria-hidden="true">Посилання скопійовано</span>
            <span className="sr-only" role="status">{copied ? "Посилання скопійовано" : ""}</span>
          </button>
        </div>
      </header>

      {m.mapStatus !== "active" ? (
        <p className="pblock pblock--notice">Медіа було представлене в попередніх хвилях Мапи рекомендованих медіа, але не входить до актуального переліку</p>
      ) : null}

      <dl className="stats">
        {m.foundedYear ? (
          <div className="stat stat--plain">
            <dt>Рік заснування</dt>
            <dd><span className="stat__big display num">{m.foundedYear}</span>{years && years > 0 ? <span className="stat__sub">{years} {plural(years, "рік", "роки", "років")} роботи</span> : null}</dd>
          </div>
        ) : null}
        <div className="stat stat--gold">
          <dt>Хвилі на Мапі</dt>
          <dd>
            <span className="stat__big display num">{inWaves.size}<small>/{published.length}</small></span>
            <span className="stat__dots" aria-hidden="true">{published.map((w) => <i key={w.id} className={inWaves.has(w.id) ? "is-on" : undefined} />)}</span>
          </dd>
        </div>
        <div className="stat stat--plain">
          <dt>Тип медіа</dt>
          <dd><span className="stat__icon"><TypeIcon size={26} weight="duotone" aria-hidden /></span><span className="stat__text">{MEDIA_TYPE_LABEL[m.mediaType]}</span></dd>
        </div>
        <div className="stat stat--plain">
          <dt>{m.coverage === "national" ? "Масштаб" : "Регіон"}</dt>
          <dd>
            <span className="stat__icon">{m.coverage === "national" ? <GlobeHemisphereEast size={26} weight="duotone" aria-hidden /> : <MapPin size={26} weight="duotone" aria-hidden />}</span>
            <span className="stat__text">{m.coverage === "national" ? "Уся Україна" : region?.name ?? "Не вказано"}</span>
          </dd>
        </div>
      </dl>

      {m.description ? (
        <div className="pblock pblock--desc">
          <h3 className="pblock__title display">Про редакцію</h3>
          {m.description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
        </div>
      ) : null}

      <section className="pblock pblock--plain" aria-labelledby={`${headingId}-a`}>
        <div className="pblock__head">
          <h3 id={`${headingId}-a`} className="pblock__title display">Результати оцінювання</h3>
          {isDemoAssessment ? <p className="demo-tag">Демонстраційні дані</p> : null}
        </div>
        {tally && tally.total ? (
          <div className="tally">
            <p className="tally__head">
              <span className="tally__big display num">{tally.high}<small>/{tally.total}</small></span>
              <span>{plural(tally.total, "індикатор", "індикатори", "індикаторів")} на високому рівні</span>
            </p>
            <div className="tally__bar" aria-hidden="true">
              {(["high", "medium", "low"] as const).map((k) => tally[k] ? <span key={k} className={`tally__seg tally__seg--${k}`} style={{ flexGrow: tally[k] }} /> : null)}
            </div>
            <ul className="tally__legend">
              <li><i className="tally__dot tally__dot--high" />Високий <b className="num">{tally.high}</b></li>
              <li><i className="tally__dot tally__dot--medium" />Середній <b className="num">{tally.medium}</b></li>
              <li><i className="tally__dot tally__dot--low" />Низький <b className="num">{tally.low}</b></li>
            </ul>
          </div>
        ) : null}
        <div className="assess">
          {(["transparency", "standards", "ethics"] as const).map((k) => {
            const items = a ? a.indicators.filter((x) => x.group === k) : [];
            const level = a ? a[k] : "not_assessed";
            const Icon = INDICATOR_ICON[k];
            return (
              <div key={k} className={`assess__block assess__block--${TONE[k]}`}>
                <div className="assess__top">
                  <Gauge level={level} size={96}><Icon size={36} /></Gauge>
                  <div className="assess__titles">
                    <p className="assess__name display">{INDICATOR[k].full}</p>
                    <p className={`assess__pill assess__pill--${level}`}>{LEVEL_LABEL[level]}</p>
                  </div>
                </div>
                <span className="sr-only">{`${INDICATOR[k].full}: ${LEVEL_LABEL[level]}`}</span>
                {items.length ? (
                  <ul className="assess__list">
                    {items.map((x) => (
                      <li key={x.key}>
                        <span className="assess__label">{x.label}</span>
                        <span className="assess__lvl"><LevelBar level={x.level} /><span>{LEVEL_LABEL[x.level]}</span></span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            );
          })}
        </div>
        {!a ? <p className="assess__note">Деталізовані результати за показниками ще не імпортовані. Включення до Мапи означає, що медіа пройшло експертне оцінювання ІМІ за методологією{method ? ` ${method.version}` : ""}.</p> : null}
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
            <div><dt>Хвиля</dt><dd>{(assessedWave ?? wave).sourceUrl ? <a className="link" href={(assessedWave ?? wave).sourceUrl!} target="_blank" rel="noopener">{(assessedWave ?? wave).title}, {(assessedWave ?? wave).periodLabel}</a> : <>{(assessedWave ?? wave).title}, {(assessedWave ?? wave).periodLabel}</>}</dd></div>
            <div><dt>Період оцінювання</dt><dd>{formatPeriod((assessedWave ?? wave).periodStart, (assessedWave ?? wave).periodEnd) ?? "Уточнюється"}</dd></div>
            <div><dt>Методологія</dt><dd>{method ? <a className="link" href={method.sourceUrl} target="_blank" rel="noopener">ІМІ, {method.version}</a> : "Уточнюється"}</dd></div>
            <div><dt>Профіль оновлено</dt><dd>{formatDate(m.updatedAt)}</dd></div>
          </dl>
          <CopyEmail className="btn-line btn-line--sm" email={ctx.reportEmail} label="Повідомити про неточність" />
        </section>
      </div>
    </div>
  );
}
