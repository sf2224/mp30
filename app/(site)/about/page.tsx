import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { WaveMedal } from "@/components/WaveMedal";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/text";

export const metadata: Metadata = { title: "Про проєкт", description: "Мета, історія та процедура відбору Мапи рекомендованих медіа." };

export default function AboutPage() {
  const waves = site.waves.slice().sort((a, b) => a.number - b.number);
  const app = site.config.applications;
  return (
    <article className="prose-page">
      <header className="prose-page__head">
        <h1 className="display">Про проєкт</h1>
        <p className="lead">
          Мапа рекомендованих медіа робить видимими незалежні та відповідальні українські редакції і допомагає людям знаходити достовірні джерела інформації у своєму регіоні.
        </p>
      </header>

      <section className="prose-section" aria-labelledby="who">
        <h2 id="who" className="display">Хто створює Мапу</h2>
        <p>Мапу у 2023 році запустили громадські організації «Інститут масової інформації» та «Детектор медіа». Експерти ІМІ оцінюють онлайн-медіа, експерти «Детектора медіа» — телеканали й радіо. Мапою користуються читачі, громадські організації, міжнародні партнери, рекламодавці та донори.</p>
        <p className="muted">Формулювання ролей партнерів, донорів і логотипи в новій версії погоджуються з ІМІ перед публікацією.</p>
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
          <li><strong>Заявка.</strong> Медіа самостійно реєструється на участь, коли ІМІ та «Детектор медіа» публічно оголошують набір.</li>
          <li><strong>Перевірка на шкідливий контент.</strong> Медіа з таким контентом далі не оцінюють.</li>
          <li><strong>Експертне оцінювання.</strong> 15 індикаторів у трьох блоках: прозорість, професійні стандарти, журналістська етика. Вибірка охоплює конкретний місяць, у шостій хвилі — жовтень 2026 року.</li>
          <li><strong>Публікація.</strong> Медіа, які пройшли оцінювання, з'являються на Мапі. Перелік оновлюється з кожною хвилею.</li>
        </ol>
        <p><Link className="link" href="/methodology/">Докладніше про методологію</Link></p>
      </section>

      <section className="prose-section" aria-labelledby="apply">
        <h2 id="apply" className="display">Як потрапити на Мапу</h2>
        <div className={`status-card${app.open ? " is-open" : ""}`}>
          <p className="status-card__state">{app.open ? "Набір відкрито" : "Набір зараз закрито"}</p>
          <p>{app.note}</p>
          {app.open && app.url ? <a className="btn-ink" href={app.url} target="_blank" rel="noopener">Подати заявку <ArrowUpRight size={16} aria-hidden /></a> : null}
        </div>
      </section>

      <section className="prose-section" aria-labelledby="report" id="report">
        <h2 className="display" id="report-h">Повідомити про неточність</h2>
        <p>Якщо на сторінці медіа неправильне посилання, логотип, назва чи інші дані, напишіть на <a className="link" href={`mailto:${site.config.reportEmail}`}>{site.config.reportEmail}</a>. Вкажіть назву медіа та що саме потрібно виправити. Канал призначений лише для виправлення даних, а не для відгуків про якість медіа.</p>
      </section>

      <section className="prose-section" aria-labelledby="limits">
        <h2 id="limits" className="display">Що означає рекомендація</h2>
        <p>Включення до Мапи означає, що медіа в період моніторингу дотримувалося професійних стандартів на рівні, визначеному методологією. Це не гарантує достовірності кожної окремої публікації.</p>
        <p><a className="link" href={site.config.legacyMapUrl} target="_blank" rel="noopener">Чинна версія Мапи на map.detector.media</a></p>
      </section>
    </article>
  );
}
