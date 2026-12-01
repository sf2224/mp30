import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { WaveMedal } from "@/components/WaveMedal";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/text";

export const metadata: Metadata = { title: "Про проєкт", description: "Мапа рекомендованих медіа — проєкт Інституту масової інформації: мета, історія та відбір медіа." };

export default function AboutPage() {
  const waves = site.waves.slice().sort((a, b) => a.number - b.number);
  const app = site.config.applications;
  const next = waves.find((w) => w.status === "planned");
  return (
    <article className="prose-page">
      <header className="prose-page__head">
        <h1 className="display">Про проєкт</h1>
        <p className="lead">
          Мапа рекомендованих медіа — проєкт Інституту масової інформації. На ній зібрані регіональні та загальнонаціональні редакції, які пройшли експертне оцінювання ІМІ. Мапа допомагає знайти надійні джерела новин у своїй громаді й робить помітними незалежні місцеві медіа.
        </p>
        <div className="prose-page__links">
          <a className="btn-ink" href={`mailto:${site.config.reportEmail}`}><EnvelopeSimple size={16} weight="bold" aria-hidden /> {site.config.reportEmail}</a>
          <a className="btn-line" href={site.config.imiUrl} target="_blank" rel="noopener">imi.org.ua <ArrowUpRight size={16} weight="bold" aria-hidden /></a>
        </div>
      </header>

      <section className="prose-section" aria-labelledby="who">
        <h2 id="who" className="display">Інститут масової інформації</h2>
        <p>ІМІ — медійна громадська організація, що працює з 1996 року. Інститут захищає права журналістів, аналізує медіасферу, протидіє пропаганді й дезінформації та документує злочини Росії проти медіа. Партнер організації «Репортери без кордонів», член міжнародної мережі IFEX.</p>
        <dl className="stats stats--mono">
          <div className="stat stat--violet"><dt>Рік заснування ІМІ</dt><dd><span className="stat__big display num">1996</span></dd></div>
          <div className="stat stat--blue"><dt>Барометр свободи слова</dt><dd><span className="stat__big display num">1998</span><span className="stat__sub">щомісячний моніторинг порушень</span></dd></div>
          <div className="stat stat--gold"><dt>Білий список ІМІ</dt><dd><span className="stat__big display num">2019</span><span className="stat__sub">оновлюється двічі на рік</span></dd></div>
          <div className="stat stat--peach"><dt>Регіонів із представниками ІМІ</dt><dd><span className="stat__big display num">20</span><span className="stat__sub">і мережа хабів «Медіабаза»</span></dd></div>
        </dl>
        <p>ІМІ запустив Мапу у 2023 році разом із партнером, ГО «Детектор медіа». Аналітики ІМІ оцінюють онлайн-медіа, телеканали й радіо оцінюють експерти партнера. Мапою користуються читачі, громадські організації, міжнародні партнери, рекламодавці та донори.</p>
      </section>

      <section className="prose-section" aria-labelledby="history">
        <h2 id="history" className="display">Хвилі моніторингу</h2>
        <ol className="about-waves">
          {waves.map((w) => (
            <li key={w.id} className={w.status === "planned" ? "is-planned" : undefined}>
              <WaveMedal number={w.number} status={w.status === "planned" ? "pending" : "included"} size={48} />
              <div>
                <p className="about-waves__title display">{w.title}</p>
                <p className="about-waves__period">{w.periodLabel}</p>
                <p className="about-waves__meta">
                  {w.status === "planned" ? <span className="tag tag--soft">Заплановано</span> : <><span className="tag tag--ink num">{w.officialCount} медіа</span><span className="tag tag--soft">Результати {formatDate(w.publishedAt, w.publishedAtPrecision)}</span></>}
                </p>
                {w.sourceUrl ? <a className="link about-waves__src" href={w.sourceUrl} target="_blank" rel="noopener">Офіційна публікація</a> : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="prose-section" aria-labelledby="how">
        <h2 id="how" className="display">Як відбирають медіа</h2>
        <ol className="steps">
          {[
            ["Заявка", "Медіа реєструється на участь, коли ІМІ оголошує набір."],
            ["Стоп-критерій", "Аналітики перевіряють ресурс на шкідливий контент. Якщо він є, медіа далі не оцінюють."],
            ["Оцінювання", "15 індикаторів у трьох блоках: прозорість, професійні стандарти, журналістська етика. Аналітики переглядають матеріали за конкретний місяць."],
            ["Публікація", "Медіа, які пройшли оцінювання, з'являються на Мапі. Перелік оновлюється з кожною хвилею."],
          ].map(([t, d], i) => (
            <li key={t}>
              <span className="steps__n" aria-hidden="true"><b>{i + 1}</b><i /></span>
              <h3 className="display">{t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
        <p><Link className="link" href="/methodology/">Докладніше про методологію</Link></p>
      </section>

      <section className="prose-section" aria-labelledby="apply">
        <h2 id="apply" className="display">Як потрапити на Мапу</h2>
        <div className={`apply${app.open ? " is-open" : ""}`}>
          <div className="apply__main">
            <p className="apply__state"><span className="apply__dot" aria-hidden="true" />{app.open ? "Набір відкрито" : "Набір зараз закрито"}</p>
            <p className="apply__title display">{next ? `Наступна хвиля — ${next.periodLabel.toLowerCase()}` : "Наступну хвилю буде оголошено"}</p>
            <p className="apply__text">{app.note}</p>
            {app.open && app.url ? <a className="btn-white" href={app.url} target="_blank" rel="noopener">Подати заявку <ArrowUpRight size={16} weight="bold" aria-hidden /></a> : null}
          </div>
          <div className="apply__side">
            <p>Щоб не пропустити набір, стежте за новинами ІМІ або напишіть нам</p>
            <a className="btn-white" href={site.config.imiUrl} target="_blank" rel="noopener">imi.org.ua <ArrowUpRight size={16} weight="bold" aria-hidden /></a>
            <a className="btn-glass" href={`mailto:${site.config.reportEmail}`}><EnvelopeSimple size={16} weight="bold" aria-hidden /> {site.config.reportEmail}</a>
          </div>
        </div>
      </section>

      <section className="prose-section" aria-labelledby="report" id="report">
        <h2 className="display" id="report-h">Повідомити про неточність</h2>
        <p>Якщо на сторінці медіа неправильне посилання, логотип, назва чи інші дані, напишіть ІМІ на <a className="link" href={`mailto:${site.config.reportEmail}`}>{site.config.reportEmail}</a>. Вкажіть назву медіа і що саме потрібно виправити.</p>
      </section>

      <section className="prose-section" aria-labelledby="limits">
        <h2 id="limits" className="display">Що означає рекомендація</h2>
        <p>Включення до Мапи означає, що медіа в період моніторингу дотримувалося професійних стандартів на рівні, визначеному методологією. Це не гарантує достовірності кожної окремої публікації.</p>
      </section>
    </article>
  );
}
