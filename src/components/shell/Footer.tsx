import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import config from "@data/config.json";
import { LogoMark } from "./LogoMark";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__block">
        <svg className="site-footer__rings" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="300" r="200" fill="none" stroke="#fff" strokeOpacity=".22" strokeWidth="2" strokeLinecap="round" strokeDasharray="120 60 40 90 220 98" />
          <circle cx="300" cy="300" r="280" fill="none" stroke="#fff" strokeOpacity=".14" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 14" />
        </svg>
        <div className="site-footer__top">
          <Link href="/" className="brand site-footer__brand" aria-label="Мапа рекомендованих медіа, головна сторінка">
            <LogoMark height={56} />
          </Link>
          <p className="site-footer__about">
            Мапу рекомендованих медіа створюють <a href={config.imiUrl} target="_blank" rel="noopener">Інститут масової інформації</a> та{" "}
            <a href={config.detectorUrl} target="_blank" rel="noopener">«Детектор медіа»</a>
          </p>
        </div>
        <nav aria-label="Додаткова навігація">
          <ul className="site-footer__links">
            <li><Link href="/map/">Мапа</Link></li>
            <li><a href={config.whiteListUrl} target="_blank" rel="noopener">Білий список <ArrowUpRight size={14} weight="bold" aria-hidden /></a></li>
            <li><Link href="/methodology/">Методологія</Link></li>
            <li><Link href="/about/">Про проєкт</Link></li>
            <li><Link href="/about/#report">Повідомити про неточність</Link></li>
            <li><Link href="/accessibility/">Доступність</Link></li>
            <li><Link href="/privacy/">Конфіденційність</Link></li>
          </ul>
        </nav>
        <p className="site-footer__copy">© Інститут масової інформації, {config.copyrightYear}</p>
      </div>
    </footer>
  );
}
