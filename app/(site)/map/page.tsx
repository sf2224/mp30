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
      <header className="map-head">
        <h1 className="display map-head__title">Мапа рекомендованих медіа</h1>
        <ul className="map-head__facts" aria-label="Коротко про Мапу">
          <li><b className="display num">{fmt(s.total)}</b> {plural(s.total, "медіа", "медіа", "медіа")}</li>
          <li><b className="display num">{s.regionsCovered}</b> {plural(s.regionsCovered, "регіон", "регіони", "регіонів")}</li>
          <li className="map-head__wave"><span className="map-head__wn num">{currentWave.number}</span>хвиля, {period ?? currentWave.periodLabel}</li>
        </ul>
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
