import { Header } from "@/components/shell/Header";
import { Footer } from "@/components/shell/Footer";
import { MotionGate } from "@/components/MotionGate";
import { site } from "@/lib/site";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">Перейти до змісту</a>
      <Header />
      {site.demo ? (
        <div className="demo-bar" role="note">
          <span className="demo-bar__tag">Пілотна версія</span>
          <span>Оцінки показників та історія хвиль 1–5 демонстраційні<span className="demo-bar__more">. Склад Мапи, області й контакти взято з чинної Мапи станом на {site.generatedAt.slice(0, 10).split("-").reverse().join(".")}</span></span>
        </div>
      ) : null}
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <MotionGate />
    </>
  );
}
