import Link from "next/link";
import { ArrowUpRight, Copyright, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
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
            <p>З усіх питань пишіть нам на пошту</p>
            <a className="btn-white" href={`mailto:${config.reportEmail}`}>
              <EnvelopeSimple size={20} weight="bold" aria-hidden /> {config.reportEmail}
            </a>
          </div>
        </div>
        <div className="site-footer__bottom">
          <nav aria-label="Додаткова навігація">
            <ul className="site-footer__links">
              <li><Link href="/why/">Чому медіа немає на Мапі</Link></li>
              <li><a href={config.whiteListUrl} target="_blank" rel="noopener">Білий список ІМІ <ArrowUpRight size={14} weight="bold" aria-hidden /></a></li>
              <li><a href={config.imiUrl} target="_blank" rel="noopener">imi.org.ua <ArrowUpRight size={14} weight="bold" aria-hidden /></a></li>
            </ul>
          </nav>
          <p className="site-footer__copy">
            <span className="site-footer__year num"><Copyright size="1.05em" weight="bold" aria-hidden /><span className="sr-only">© Інститут масової інформації,</span>{config.copyrightYear}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
