import type { Metadata } from "next";
import { MapExplorer } from "@/components/map/MapExplorer";
import { UkraineGeometry, REGION_ANCHORS } from "@/components/map/UkraineGeometry";
import { currentWave, mediaIndex, regions, site, stats, whiteListOnly } from "@/lib/site";
import { fmt, formatDate, formatPeriod, plural, shortPeriod } from "@/lib/text";
import { profileContext } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Мапа",
  description: "Знаходьте якісні українські медіа за регіоном, форматом та результатами експертного моніторингу.",
};

export default function MapPage() {
  const s = stats();
  const period = formatPeriod(currentWave.periodStart, currentWave.periodEnd);
  return (
    <div className="map-page">
      <header className="container map-page__head">
        <div>
          <h1 className="display map-page__title">Мапа рекомендованих медіа</h1>
          <p className="map-page__lead">Знаходьте якісні українські медіа за регіоном, форматом та результатами експертного моніторингу</p>
        </div>
        <dl className="map-stats">
          <div><dt>Рекомендованих медіа</dt><dd className="display num">{fmt(s.total)}</dd></div>
          <div><dt>{plural(s.regionsCovered, "Регіон", "Регіони", "Регіонів")} охоплено</dt><dd className="display num">{s.regionsCovered}</dd></div>
          <div><dt>Останній моніторинг</dt><dd className="map-stats__text">{period ?? currentWave.periodLabel}<span>результати {formatDate(currentWave.publishedAt, currentWave.publishedAtPrecision)}</span></dd></div>
        </dl>
      </header>
      <MapExplorer
        items={mediaIndex}
        whiteOnly={whiteListOnly}
        regions={regions.map((r) => ({ id: r.id, name: r.name, shortName: r.shortName, locative: r.locative }))}
        anchors={REGION_ANCHORS}
        ctx={profileContext()}
        waveNumber={currentWave.number}
        waveLabel={shortPeriod(currentWave.periodLabel)}
        dataDate={formatDate(site.generatedAt.slice(0, 10))}
      >
        <UkraineGeometry />
      </MapExplorer>
    </div>
  );
}
