import Link from "next/link";
import { ArrowUpRight, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import config from "@data/config.json";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__block">
        <div className="site-footer__top">
          <p className="site-footer__title display">
            Мапа рекомендованих медіа — проєкт <a href={config.imiUrl} target="_blank" rel="noopener">Інституту масової інформації</a>
          </p>
          <div className="site-footer__contact">
            <p>Питання, виправлення даних, співпраця</p>
            <a className="btn-white" href={`mailto:${config.reportEmail}`}>
              <EnvelopeSimple size={20} weight="bold" aria-hidden /> {config.reportEmail}
            </a>
          </div>
        </div>
        <nav aria-label="Додаткова навігація">
          <ul className="site-footer__links">
            <li><Link href="/map/">Мапа</Link></li>
            <li><a href={config.whiteListUrl} target="_blank" rel="noopener">Білий список <ArrowUpRight size={14} weight="bold" aria-hidden /></a></li>
            <li><Link href="/methodology/">Методологія</Link></li>
            <li><Link href="/about/">Про проєкт</Link></li>
            <li><a href={config.imiUrl} target="_blank" rel="noopener">imi.org.ua <ArrowUpRight size={14} weight="bold" aria-hidden /></a></li>
            <li><Link href="/accessibility/">Доступність</Link></li>
            <li><Link href="/privacy/">Конфіденційність</Link></li>
          </ul>
        </nav>
        <p className="site-footer__copy">© Інститут масової інформації, {config.copyrightYear}</p>
      </div>
    </footer>
  );
}
