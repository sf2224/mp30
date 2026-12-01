import type { Metadata } from "next";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Конфіденційність", description: "Які дані обробляє сайт Мапи рекомендованих медіа Інституту масової інформації." };

export default function PrivacyPage() {
  const email = site.config.reportEmail;
  return (
    <article className="prose-page">
      <header className="prose-page__head">
        <ul className="tags"><li className="tag tag--soft">Редакція від 1 грудня 2026 року</li></ul>
        <h1 className="display">Конфіденційність</h1>
        <p className="lead">
          Мапу рекомендованих медіа веде Інститут масової інформації. Тут пояснюємо, які дані обробляє сайт, а які ні, і що ми публікуємо про редакції.
        </p>
        <div className="prose-page__links">
          <a className="btn-ink" href={`mailto:${email}`}><EnvelopeSimple size={16} weight="bold" aria-hidden /> {email}</a>
        </div>
      </header>

      <dl className="stats" aria-label="Коротко">
        <div className="stat stat--violet"><dt>Файлів cookie</dt><dd><span className="stat__big display num">0</span></dd></div>
        <div className="stat stat--blue"><dt>Систем аналітики й рекламних трекерів</dt><dd><span className="stat__big display num">0</span></dd></div>
        <div className="stat stat--gold"><dt>Облікових записів для відвідувачів</dt><dd><span className="stat__big display num">0</span></dd></div>
        <div className="stat stat--peach"><dt>Форм, що збирають ваші дані</dt><dd><span className="stat__big display num">0</span></dd></div>
      </dl>

      <section className="prose-section" aria-labelledby="p-collect">
        <h2 id="p-collect" className="display">Що сайт не збирає</h2>
        <p>Щоб користуватися Мапою, не потрібно реєструватися чи щось про себе повідомляти. Сайт не ставить файли cookie, не підключає аналітику, рекламні мережі чи пікселі соцмереж. Шрифти, логотипи й дані про медіа завантажуються з того самого сайту, без звернень до сторонніх сервісів.</p>
        <p>Пошук, обрана область і фільтри зберігаються лише в адресі сторінки. Завдяки цьому посиланням на добірку можна поділитися, а самі запити до нас не надходять.</p>
      </section>

      <section className="prose-section" aria-labelledby="p-host">
        <h2 id="p-host" className="display">Технічні дані хостингу</h2>
        <p>Зараз сайт розміщено на GitHub Pages. Як і будь-який вебсервер, хостинг може фіксувати технічні дані запитів: IP-адресу, час звернення, тип браузера. GitHub використовує їх для безпеки та роботи сервісу відповідно до своєї <a className="link" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noopener">політики конфіденційності</a>. ІМІ ці дані не отримує і не аналізує.</p>
      </section>

      <section className="prose-section" aria-labelledby="p-media">
        <h2 id="p-media" className="display">Що ми публікуємо про медіа</h2>
        <p>На Мапі є лише публічна інформація про редакції: назва, логотип, тип медіа, регіон і населений пункт, сайт, сторінки в соцмережах, короткий опис, рік заснування, участь у хвилях моніторингу та результати оцінювання ІМІ.</p>
        <p>Ми не публікуємо точні адреси редакцій, особисті телефони й пошту журналістів, службові нотатки аналітиків. Під час війни така інформація може наражати людей на небезпеку.</p>
        <p className="callout">Якщо дані про ваше медіа неточні або ви хочете щось прибрати, напишіть на <a className="link" href={`mailto:${email}`}>{email}</a> і вкажіть назву медіа.</p>
      </section>

      <section className="prose-section" aria-labelledby="p-browser">
        <h2 id="p-browser" className="display">Що відбувається у вашому браузері</h2>
        <ul className="bullets">
          <li>Кнопка «Скопіювати посилання» записує адресу сторінки у ваш буфер обміну. На телефоні вона відкриває системне меню «Поділитися».</li>
          <li>Вибірка у форматі CSV формується на вашому пристрої й нікуди не надсилається.</li>
          <li>Посилання на сайти медіа, imi.org.ua та Білий список ІМІ відкриваються в новій вкладці. На тих сайтах діють їхні власні правила конфіденційності.</li>
          <li>Робочий простір аналітиків ІМІ закритий для відвідувачів. Ключ доступу співробітника зберігається лише у вкладці браузера і зникає, щойно її закрити.</li>
        </ul>
      </section>

      <section className="prose-section" aria-labelledby="p-mail">
        <h2 id="p-mail" className="display">Якщо ви пишете нам</h2>
        <p>Листи на <a className="link" href={`mailto:${email}`}>{email}</a> ІМІ використовує, щоб відповісти вам і, за потреби, виправити дані на Мапі. Відповідно до Закону України «Про захист персональних даних» ви можете попросити уточнити, виправити або видалити інформацію про себе, написавши на ту саму адресу.</p>
      </section>

      <section className="prose-section" aria-labelledby="p-changes">
        <h2 id="p-changes" className="display">Зміни</h2>
        <p>Якщо сайт почне обробляти інші дані, наприклад через нові сервіси чи інший хостинг, ми оновимо цю сторінку і дату редакції вгорі.</p>
      </section>
    </article>
  );
}
