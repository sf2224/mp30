import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { IconEthics, IconStandards, IconTransparency } from "@/components/icons";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Методологія", description: "Як аналітики Інституту масової інформації оцінюють медіа для Мапи рекомендованих медіа." };

const BLOCKS = [
  {
    key: "transparency", Icon: IconTransparency, title: "Прозорість та відповідальність", letter: "А",
    lead: "Чи може аудиторія дізнатися, хто стоїть за медіа і як із ним зв'язатися.",
    items: [
      ["Контактна інформація", "Контакти для зв'язку з редакцією, зокрема щоб повідомити про помилку."],
      ["Інформація про власника", "Власник (кінцевий бенефіціар), головний редактор і склад авторів."],
      ["Редакційна політика", "Оприлюднені правила роботи: виправлення помилок, етичні стандарти, маркування реклами."],
    ],
  },
  {
    key: "standards", Icon: IconStandards, title: "Професійні стандарти", letter: "Б",
    lead: "Як медіа працює з фактами. Для онлайн-медіа частка новин без порушень стандартів має становити щонайменше 85%.",
    items: [
      ["Авторство матеріалів", "У публікації зазначено ім'я та прізвище автора."],
      ["Власний контент", "Не менше 20% власних новин і 80% власних великих матеріалів."],
      ["Баланс", "Позиції сторін конфлікту представлені, звернення по коментар зафіксоване."],
      ["Достовірність", "Кожен факт має джерело, яке можна перевірити."],
      ["Відділення фактів від коментарів", "Оцінки журналіста не змішуються з фактами."],
    ],
  },
  {
    key: "ethics", Icon: IconEthics, title: "Журналістська етика", letter: "В",
    lead: "Чи дотримується медіа базових етичних принципів.",
    items: [
      ["Маркування реклами", "Рекламні й партнерські матеріали чітко позначені."],
      ["Матеріали з ознаками замовності", "Немає джинси. Ознаку фіксують, коли в матеріалі збігаються чотири й більше маркери."],
      ["Сексизм", "Немає дискримінації та стереотипів за ознакою статі чи гендеру."],
      ["Контент, що шокує", "Чутливі матеріали марковані, без невиправданих сцен насильства."],
      ["Мова ворожнечі", "Немає закликів до насильства чи дискримінації груп людей."],
      ["Заборонена реклама", "Немає реклами, забороненої законодавством."],
      ["Оцінка контексту", "Репутація видання та його роль у громаді."],
    ],
  },
] as const;

export default function MethodologyPage() {
  const v = site.methodology.versions.at(-1)!;
  return (
    <article className="prose-page">
      <header className="prose-page__head">
        <ul className="tags"><li className="tag tag--ink">Версія {v.version}</li><li className="tag tag--soft">Остання редакція 15 вересня 2026</li></ul>
        <h1 className="display">Методологія</h1>
        <p className="lead">
          Методологію Мапи розробили аналітики Інституту масової інформації. Вона перевіряє три речі: чи відкрито медіа розповідає про себе, чи дотримується стандартів журналістики і чи не порушує базових етичних принципів.
        </p>
        <div className="prose-page__links">
          <a className="btn-ink" href={v.sourceUrl} target="_blank" rel="noopener">Повна методологія на imi.org.ua <ArrowUpRight size={16} weight="bold" aria-hidden /></a>
          <a className="btn-line" href={`mailto:${site.config.reportEmail}`}><EnvelopeSimple size={16} weight="bold" aria-hidden /> {site.config.reportEmail}</a>
        </div>
      </header>

      <dl className="stats stats--mono" aria-label="Методологія в цифрах">
        <div className="stat stat--violet"><dt>Індикаторів у трьох блоках</dt><dd><span className="stat__big display num">15</span></dd></div>
        <div className="stat stat--gold"><dt>Новин без порушень стандартів</dt><dd><span className="stat__big display num">{site.config.onlineStandardsThreshold}%</span><span className="stat__sub">щонайменше, для онлайн-медіа</span></dd></div>
        <div className="stat stat--blue"><dt>Власних новин</dt><dd><span className="stat__big display num">20%</span><span className="stat__sub">і 80% власних великих матеріалів</span></dd></div>
        <div className="stat stat--peach"><dt>Матеріал із політичною джинсою</dt><dd><span className="stat__big display num">1</span><span className="stat__sub">і медіа отримує нуль за цей критерій</span></dd></div>
      </dl>

      <section className="prose-section" aria-labelledby="stop">
        <h2 id="stop" className="display">Стоп-критерій</h2>
        <p>Спочатку аналітики ІМІ перевіряють, чи немає на ресурсі шкідливого контенту. Якщо він є, медіа далі не оцінюють. Перелік такого контенту спирається на статті 36, 42 і 119 Закону України «Про медіа», Закон «Про рекламу», критерії GARM і Кодекс етики українського журналіста.</p>
        <p>Це, зокрема, виправдання російської агресії, подача війни як «внутрішнього конфлікту», заклики до порушення територіальної цілісності України, пропаганда тероризму, наркотиків, реклама незаконних товарів і зневага до державної мови.</p>
      </section>

      <section className="prose-section" aria-labelledby="blocks">
        <h2 id="blocks" className="display">Три блоки, 15 індикаторів</h2>
        <div className="method-blocks">
          {BLOCKS.map((b) => (
            <section key={b.key} className={`method-block method-block--${b.key}`} aria-labelledby={`b-${b.key}`}>
              <p className="method-block__letter">Блок {b.letter}</p>
              <div className="method-block__head">
                <span className="method-block__icon"><b.Icon size={28} /></span>
                <h3 id={`b-${b.key}`} className="display">{b.title}</h3>
              </div>
              <p className="method-block__lead">{b.lead}</p>
              <ol className="method-block__list">
                {b.items.map(([t, d]) => (
                  <li key={t}><strong>{t}</strong><span>{d}</span></li>
                ))}
              </ol>
            </section>
          ))}
        </div>
        <p className="muted">Тут короткий виклад. Повні формулювання індикаторів і маркери порушень опубліковані на <a className="link" href={v.sourceUrl} target="_blank" rel="noopener">сайті ІМІ</a>. Телеканали й радіо оцінюють за окремою методологією партнера проєкту, <a className="link" href={site.methodology.detectorMethodologyUrl} target="_blank" rel="noopener">ГО «Детектор медіа»</a>.</p>
      </section>

      <section className="prose-section" aria-labelledby="levels">
        <h2 id="levels" className="display">Рівні на картках медіа</h2>
        <p>Картки показують три узагальнені показники: прозорість, стандарти й етику. Кожен має рівень — високий, середній, низький, «не оцінено» або «не застосовується».</p>
        <p className="callout">Правило, за яким результати моніторингу переводяться в ці рівні, ще не затверджене аналітиками ІМІ. Поки його немає, на публічних картках показано «Оцінки показників уточнюються».</p>
      </section>

      <section className="prose-section" aria-labelledby="diff">
        <h2 id="diff" className="display">Мапа і Білий список — різні інструменти</h2>
        <div className="compare">
          <div>
            <h3 className="display">Мапа рекомендованих медіа</h3>
            <ul>
              <li>Регіональні та загальнонаціональні медіа всіх форматів</li>
              <li>Медіа подають заявку під час набору</li>
              <li>Поріг стандартів для онлайн-медіа — {site.config.onlineStandardsThreshold}%</li>
              <li>Проєкт ІМІ з 2023 року</li>
            </ul>
          </div>
          <div className="compare--white">
            <h3 className="display">Білий список ІМІ</h3>
            <ul>
              <li>50 найпопулярніших загальнонаціональних онлайн-медіа у вибірці</li>
              <li>Глибинне оцінювання двічі на рік, з 2019 року</li>
              <li>Поріг — {site.config.whiteListThreshold}% дотримання стандартів</li>
              <li>Окрема методологія ІМІ, у середньому близько 96% дотримання стандартів</li>
            </ul>
          </div>
        </div>
        <p className="muted"><Link className="link" href="/why/">Чому медіа може не бути на Мапі</Link>. Медіа може бути в обох переліках. Включення до Мапи не означає включення до Білого списку і навпаки. Національні онлайн-медіа з Мапи, які показали 95% і більше, долучають до наступного моніторингу Білого списку.</p>
      </section>
    </article>
  );
}
