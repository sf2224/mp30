import Link from "next/link";
import config from "@data/config.json";
import { ImiLogo } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <ImiLogo height={28} />
          <p>
            Мапу рекомендованих медіа створюють <a className="link" href={config.imiUrl} target="_blank" rel="noopener">Інститут масової інформації</a> та{" "}
            <a className="link" href={config.detectorUrl} target="_blank" rel="noopener">«Детектор медіа»</a>
          </p>
        </div>
        <nav aria-label="Додаткова навігація">
          <ul className="site-footer__links">
            <li><Link href="/methodology/">Методологія</Link></li>
            <li><Link href="/about/">Про проєкт</Link></li>
            <li><a href={config.whiteListUrl} target="_blank" rel="noopener">Білий список</a></li>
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
