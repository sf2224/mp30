import { Header } from "@/components/shell/Header";
import { Footer } from "@/components/shell/Footer";
import { MotionGate } from "@/components/MotionGate";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main">Перейти до змісту</a>
      <Header />
      <main id="main" tabIndex={-1}>{children}</main>
      <Footer />
      <MotionGate />
    </>
  );
}
