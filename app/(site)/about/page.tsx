import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { WaveMedal } from "@/components/WaveMedal";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/text";
import { CopyEmail } from "@/components/ui/CopyEmail";

const DOC_KIND = { results: "Результати", call: "Набір заявок", progress: "Моніторинг", method: "Методологія", news: "Новина" } as const;

/** Keeps the arrow on the same line as the last word, so it never wraps alone. */
function WithArrow({ text }: { text: string }) {
  const i = text.lastIndexOf(" ");
  return <>{text.slice(0, i + 1)}<span className="nowrap">{text.slice(i + 1)}<ArrowUpRight size={14} weight="bold" aria-hidden /></span></>;
}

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
          <CopyEmail className="btn-ink" email={site.config.reportEmail} />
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
        <p>Результати кожної хвилі ІМІ публікує на своєму сайті. Тут зібрано ці публікації, а також оголошення про набір заявок і новини про хід моніторингу.</p>
        <ol className="about-waves">
          {waves.map((w) => {
            const docs = [
              ...(w.sourceUrl ? [{ date: w.publishedAt, precision: w.publishedAtPrecision, title: "", url: w.sourceUrl, kind: "results" as const }] : []),
              ...w.materials.map((m) => ({ ...m, precision: "day" as const })),
            ].sort((a, b) => (a.date ?? "").localeCompare(b.date ?? "")); // oldest first; undated calls open the wave
            return (
              <li key={w.id} className={w.status === "planned" ? "is-planned" : undefined}>
                <div className="about-waves__head">
                  <WaveMedal number={w.number} status={w.status === "planned" ? "pending" : "included"} size={48} />
                  <div>
                    <p className="about-waves__title display">
                      {w.sourceUrl ? <a href={w.sourceUrl} target="_blank" rel="noopener">{w.title} <ArrowUpRight size={16} weight="bold" aria-hidden /><span className="sr-only">(результати на сайті ІМІ, нова вкладка)</span></a> : w.title}
                    </p>
                    <p className="about-waves__period">{w.periodLabel}</p>
                    <p className="about-waves__meta">
                      {w.status === "planned" ? <span className="about-waves__plan">Заплановано</span> : <span className="tag tag--ink num">{w.officialCount} медіа</span>}
                    </p>
                  </div>
                </div>
                {docs.length ? (
                  <ol className="about-waves__docs" aria-label={`Публікації ІМІ про хвилю ${w.number}, від першої до останньої`}>
                    {docs.map((d) => (
                      <li key={d.url} className={d.kind === "results" ? "is-main" : undefined}>
                        <span className="about-waves__kind"><span>{DOC_KIND[d.kind]}</span>{d.date ? <time dateTime={d.date}>{formatDate(d.date, d.precision)}</time> : null}</span>
                        <a href={d.url} target="_blank" rel="noopener"><WithArrow text={d.kind === "results" ? `${w.officialCount} медіа увійшли до Мапи` : d.title} /><span className="sr-only">(нова вкладка)</span></a>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </li>
            );
          })}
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
            <CopyEmail className="btn-glass" email={site.config.reportEmail} />
          </div>
        </div>
      </section>

      <section className="prose-section" aria-labelledby="report" id="report">
        <h2 className="display" id="report-h">Повідомити про неточність</h2>
        <p>Якщо на сторінці медіа неправильне посилання, логотип, назва чи інші дані, напишіть ІМІ на <CopyEmail inline icon={false} email={site.config.reportEmail} />. Вкажіть назву медіа і що саме потрібно виправити.</p>
      </section>

      <section className="prose-section" aria-labelledby="limits">
        <h2 id="limits" className="display">Що означає рекомендація</h2>
        <p>Включення до Мапи означає, що медіа в період моніторингу дотримувалося професійних стандартів на рівні, визначеному методологією. Це не гарантує достовірності кожної окремої публікації.</p>
      </section>
    </article>
  );
}
