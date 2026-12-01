import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Доступність" };

export default function AccessibilityPage() {
  return (
    <article className="prose-page">
      <header className="prose-page__head">
        <h1 className="display">Доступність</h1>
        <p className="lead">Ми прагнемо, щоб Мапою могли користуватися всі, зокрема люди, які працюють із клавіатурою, програмами екранного доступу чи збільшеним текстом. Орієнтир — WCAG 2.2 рівня AA.</p>
      </header>
      <section className="prose-section">
        <h2 className="display">Що вже передбачено</h2>
        <ul className="bullets">
          <li>Кожну область можна обрати клавіатурою (Tab, Enter) або зі списку областей під мапою.</li>
          <li>Колір області доповнено числом у підказці та в списку, а рівні показників підписані текстом поруч із кільцевою шкалою.</li>
          <li>Діалоги утримують фокус, закриваються клавішею Escape і повертають фокус туди, звідки їх відкрили.</li>
          <li>Анімація вимикається, якщо в системі ввімкнено зменшення руху.</li>
          <li>Текст масштабується без втрати змісту, сторінки працюють від 320 px завширшки.</li>
        </ul>
      </section>
      <section className="prose-section">
        <h2 className="display">Зворотний зв'язок</h2>
        <p>Якщо щось не працює, напишіть Інституту масової інформації на <a className="link" href={`mailto:${site.config.reportEmail}`}>{site.config.reportEmail}</a>.</p>
      </section>
    </article>
  );
}
