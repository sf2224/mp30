import Link from "next/link";
import { Header } from "@/components/shell/Header";
import { Footer } from "@/components/shell/Footer";

export default function NotFound() {
  return (
    <>
    <Header />
    <main id="main" className="container prose-page">
      <header className="prose-page__head">
        <h1 className="display">Сторінку не знайдено</h1>
        <p className="lead">Можливо, посилання застаріло або медіа більше не входить до актуального переліку.</p>
        <div className="prose-page__links">
          <Link href="/map/" className="btn btn--primary">Відкрити мапу</Link>
          <Link href="/" className="btn btn--secondary">На головну</Link>
        </div>
      </header>
    </main>
    <Footer />
    </>
  );
}
