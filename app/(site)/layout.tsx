import { Header } from "@/components/shell/Header";
import { Footer } from "@/components/shell/Footer";
import { site } from "@/lib/site";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
        <a className="skip-link" href="#main">Перейти до змісту</a>
        <Header />
        {site.demo ? (
          <div className="demo-bar" role="note">
            <div className="container">
              <strong>Пілотна версія.</strong> Оцінки показників та історія участі в хвилях 1–5 — демонстраційні дані. Склад Мапи, області й контакти — з чинної Мапи станом на {site.generatedAt.slice(0, 10).split("-").reverse().join(".")}.
            </div>
          </div>
        ) : null}
        <main id="main" tabIndex={-1}>{children}</main>
        <Footer />
    </>
  );
}
