import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { UkraineGeometry } from "@/components/map/UkraineGeometry";
import { RingLayers } from "@/components/map/RingLayers";
import { regionFillCss } from "@/components/map/regionFill";
import { WhiteListMark } from "@/components/icons";
import { WaveStamp } from "@/components/WaveMedal";
import { HomeSearch } from "@/components/HomeSearch";
import { currentWave, mediaIndex, site, stats, whiteListOnly } from "@/lib/site";
import { fmt, formatDate, plural, shortPeriod } from "@/lib/text";

export default function Home() {
  const s = stats();
  const wl = site.whitelist.period;
  return (
    <div className="home">
      <section className="home-hero container" aria-labelledby="home-title">
        <div className="home-hero__head">
          <h1 id="home-title" className="display home-hero__title">Обирайте медіа свідомо</h1>
          <p className="home-hero__lead">
            Два інструменти Інституту масової інформації, які допомагають знаходити якісні, прозорі та відповідальні українські медіа
          </p>
        </div>

        <div className="home-cards">
          <article className="home-card home-card--map" aria-labelledby="card-map-title">
            <div className="home-card__body">
              <WaveStamp number={currentWave.number} label={shortPeriod(currentWave.periodLabel)} />
              <h2 id="card-map-title" className="display home-card__title">Мапа рекомендованих медіа</h2>
              <p className="home-card__text">Знаходьте якісні регіональні та загальнонаціональні медіа в усіх куточках України</p>
              <dl className="home-card__figures">
                <div>
                  <dt className="sr-only">Кількість медіа</dt>
                  <dd className="display num home-card__figure">{fmt(s.total)}</dd>
                  <dd className="home-card__caption">{plural(s.total, "рекомендоване медіа", "рекомендовані медіа", "рекомендованих медіа")} у {s.regionsCovered} регіонах</dd>
                </div>
                <div>
                  <dt className="sr-only">Поріг стандартів</dt>
                  <dd className="display num home-card__figure">{site.config.onlineStandardsThreshold}%+</dd>
                  <dd className="home-card__caption">поріг дотримання професійних стандартів для онлайн-медіа за методологією Мапи</dd>
                </div>
              </dl>
              <Link href="/map/" className="btn btn--primary btn--lg home-card__cta">
                Відкрити мапу <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <div className="home-card__visual home-map" aria-hidden="true">
              <style>{regionFillCss(".home-map", s.byRegion)}</style>
              <div className="ua-map ua-map--static">
                <RingLayers />
                <UkraineGeometry idPrefix="home" />
              </div>
            </div>
          </article>

          <article className="home-card home-card--white" aria-labelledby="card-wl-title">
            <div className="home-card__body">
              <span className="home-card__eyebrow">
                <WhiteListMark size={20} /> {wl.label}
              </span>
              <h2 id="card-wl-title" className="display home-card__title">Білий список ІМІ</h2>
              <p className="home-card__text">Загальнонаціональні онлайн-медіа, які демонструють найвищий рівень дотримання професійних стандартів</p>
              <dl className="home-card__figures">
                <div>
                  <dt className="sr-only">Кількість медіа</dt>
                  <dd className="display num home-card__figure">{wl.count}</dd>
                  <dd className="home-card__caption">{plural(wl.count, "медіа", "медіа", "медіа")} в актуальному списку, оприлюдненому {formatDate(wl.publishedAt)}</dd>
                </div>
                <div>
                  <dt className="sr-only">Поріг стандартів</dt>
                  <dd className="display num home-card__figure">{site.config.whiteListThreshold}%+</dd>
                  <dd className="home-card__caption">поріг дотримання професійних стандартів</dd>
                </div>
              </dl>
              <a href={site.config.whiteListUrl} className="btn btn--gold btn--lg home-card__cta" target="_blank" rel="noopener">
                Переглянути Білий список <ArrowUpRight size={18} aria-hidden />
                <span className="sr-only">(відкриється в новій вкладці)</span>
              </a>
            </div>
            <div className="home-card__seal" aria-hidden="true">
              <WhiteListMark size={88} />
            </div>
          </article>
        </div>

        <HomeSearch
          mapItems={mediaIndex.map(({ id, slug, name, type, region, domain, wl, q }) => ({ id, slug, name, type, region, domain, wl, q }))}
          whiteOnly={whiteListOnly}
          regions={site.regions.map((r) => ({ id: r.id, name: r.shortName }))}
          whiteListUrl={site.config.whiteListUrl}
        />
      </section>
    </div>
  );
}
