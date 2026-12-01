import type { Metadata } from "next";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Конфіденційність" };

export default function PrivacyPage() {
  return (
    <article className="prose-page">
      <header className="prose-page__head">
        <h1 className="display">Конфіденційність</h1>
        <p className="lead">Публічна частина сайту не використовує файли cookie, не має облікових записів користувачів і не підключає сторонні системи аналітики.</p>
      </header>
      <section className="prose-section">
        <h2 className="display">Які дані про медіа ми показуємо</h2>
        <p>Лише публічну інформацію про редакції: назву, тип, регіон, населений пункт, сайт і сторінки в соцмережах. Точні адреси редакцій, приватні контакти та службові нотатки аналітиків не публікуються, щоб не наражати журналістів на небезпеку.</p>
      </section>
      <section className="prose-section">
        <h2 className="display">Контакти</h2>
        <p>Сайт веде Інститут масової інформації. Питання щодо даних на сайті надсилайте на <a className="link" href={`mailto:${site.config.reportEmail}`}>{site.config.reportEmail}</a>.</p>
      </section>
    </article>
  );
}
