import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, EnvelopeSimple, ClipboardText, Prohibit, ChartBar, CalendarDots, Television, ArrowsClockwise } from "@phosphor-icons/react/dist/ssr";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Чому медіа немає на Мапі",
  description: "Чим Мапа рекомендованих медіа відрізняється від Білого списку ІМІ і чому медіа може не бути на Мапі.",
};

const REASONS = [
  { Icon: ClipboardText, title: "Медіа не подавало заявку", text: "На Мапу потрапляють лише ті редакції, які зареєструвалися під час набору. ІМІ не додає медіа самостійно, тож навіть сильне видання не з'явиться на Мапі без заявки." },
  { Icon: Prohibit, title: "Спрацював стоп-критерій", text: "Якщо аналітики знаходять на ресурсі шкідливий контент, наприклад виправдання російської агресії чи заборонену рекламу, медіа далі не оцінюють." },
  { Icon: ChartBar, title: "Не вистачило балів", text: "Медіа не досягло порогу методології: менше 85% новин без порушень стандартів, замало власного контенту, немає даних про власника чи редакційних політик, знайдено джинсу." },
  { Icon: CalendarDots, title: "Оцінювали інший період", text: "Кожна хвиля перевіряє матеріали за конкретний місяць. Медіа, яке вийшло пізніше, змінилося або пропустило хвилю, може з'явитися на Мапі в наступному наборі." },
  { Icon: Television, title: "Інша методологія для мовників", text: "Телеканали й радіо оцінюють за окремою методологією партнера проєкту, ГО «Детектор медіа». Їхні результати залежать від інших критеріїв." },
  { Icon: ArrowsClockwise, title: "Перелік оновлюється", text: "Мапа показує результат актуальної хвилі. Медіа, яке було на Мапі раніше, могло не пройти нове оцінювання або не подати заявку повторно." },
];

const FAQ = [
  ["Якщо медіа немає на Мапі, воно погане?", "Ні. Відсутність на Мапі нічого не каже про якість редакції, яку не оцінювали. Найчастіша причина в тому, що медіа просто не подавало заявку."],
  ["Чи може медіа бути і на Мапі, і в Білому списку?", "Так. Це два окремі переліки з різними правилами відбору. Включення до одного не означає включення до іншого. Національні онлайн-медіа з Мапи, які показали 95% і більше, ІМІ долучає до наступного моніторингу Білого списку."],
  ["Я шукаю медіа з Білого списку, а Мапа його не знаходить", "Якщо видання є в Білому списку, але не на Мапі, пошук на Мапі покаже його окремою золотою карткою з посиланням на Білий список."],
  ["Як потрапити на Мапу?", "Подати заявку під час наступного набору. Про його початок ІМІ повідомить на imi.org.ua."],
] as const;

export default function WhyPage() {
  const wl = site.whitelist.period;
  const email = site.config.reportEmail;
  return (
    <article className="prose-page">
      <header className="prose-page__head">
        <h1 className="display">Чому медіа немає на Мапі</h1>
        <p className="lead">
          Мапа рекомендованих медіа і Білий список ІМІ — два різні інструменти Інституту масової інформації. Вони відбирають медіа за різними правилами, тому редакція може бути в одному переліку і не бути в іншому.
        </p>
      </header>

      <section className="prose-section" aria-labelledby="w-diff">
        <h2 id="w-diff" className="display">Мапа і Білий список: у чому різниця</h2>
        <div className="duel">
          <div className="duel__card duel__card--map">
            <p className="duel__kicker">Базовий рівень довіри</p>
            <h3 className="display">Мапа рекомендованих медіа</h3>
            <p className="duel__lead">Широкий перелік відповідальних медіа з усіх регіонів. Показує, де шукати надійні новини у своїй громаді.</p>
            <dl className="duel__facts">
              <div><dt>Хто</dt><dd>Регіональні та загальнонаціональні медіа: онлайн, телебачення, радіо, центри розслідувань</dd></div>
              <div><dt>Як потрапляють</dt><dd>Медіа подає заявку під час набору</dd></div>
              <div><dt>Поріг</dt><dd><b className="display num">{site.config.onlineStandardsThreshold}%</b> новин без порушень стандартів</dd></div>
              <div><dt>Як часто</dt><dd>Хвилями, з 2023 року</dd></div>
            </dl>
            <Link className="btn-white" href="/map/">Відкрити Мапу</Link>
          </div>
          <div className="duel__card duel__card--white">
            <p className="duel__kicker">Найвищий рівень стандартів</p>
            <h3 className="display">Білий список ІМІ</h3>
            <p className="duel__lead">Короткий перелік найякісніших загальнонаціональних онлайн-медіа з найнижчими показниками маніпуляцій, джинси, фейків, сексизму й мови ворожнечі.</p>
            <dl className="duel__facts">
              <div><dt>Хто</dt><dd>Лише загальнонаціональні онлайн-медіа, у вибірці близько 50 найпопулярніших</dd></div>
              <div><dt>Як потрапляють</dt><dd>ІМІ сам формує вибірку, заявка не потрібна</dd></div>
              <div><dt>Поріг</dt><dd><b className="display num">{site.config.whiteListThreshold}%</b> дотримання стандартів, у середньому близько 96%</dd></div>
              <div><dt>Як часто</dt><dd>Двічі на рік, з 2019 року. За {wl.label.toLowerCase()} — {wl.count} медіа</dd></div>
            </dl>
            <a className="btn-ink" href={site.config.whiteListUrl} target="_blank" rel="noopener">Білий список ІМІ <ArrowUpRight size={16} weight="bold" aria-hidden /></a>
          </div>
        </div>
        <p className="muted">Простіше кажучи, Мапа відповідає на питання «кому в моєму регіоні можна довіряти», а Білий список — «хто з великих національних медіа працює найчистіше».</p>
      </section>

      <section className="prose-section" aria-labelledby="w-why">
        <h2 id="w-why" className="display">Чому медіа може не бути на Мапі</h2>
        <ol className="reasons">
          {REASONS.map(({ Icon, title, text }) => (
            <li key={title}>
              <span className="reasons__icon"><Icon size={26} weight="duotone" aria-hidden /></span>
              <h3 className="display">{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="prose-section" aria-labelledby="w-faq">
        <h2 id="w-faq" className="display">Часті питання</h2>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <p className="callout">Не знайшли відповіді або бачите помилку? Напишіть ІМІ на <a className="link" href={`mailto:${email}`}>{email}</a></p>
        <div className="prose-page__links">
          <Link className="btn-line" href="/methodology/">Методологія Мапи</Link>
          <a className="btn-line" href={`mailto:${email}`}><EnvelopeSimple size={16} weight="bold" aria-hidden /> {email}</a>
        </div>
      </section>
    </article>
  );
}
