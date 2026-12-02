import type { Metadata } from "next";
import { ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { MapExplorer } from "@/components/map/MapExplorer";
import { UkraineGeometry, REGION_ANCHORS } from "@/components/map/UkraineGeometry";
import { currentWave, mediaIndex, regions, stats, whiteListOnly } from "@/lib/site";
import { fmt, formatPeriod, plural, shortPeriod } from "@/lib/text";
import { profileContext } from "@/lib/profile";

export const metadata: Metadata = {
  title: "Мапа",
  description: "Знаходьте якісні українські медіа за регіоном, форматом та результатами експертного моніторингу.",
};

export default function MapPage() {
  const s = stats();
  const period = formatPeriod(currentWave.periodStart, currentWave.periodEnd);
  const periodRaw = period ?? currentWave.periodLabel;
  const periodText = periodRaw.charAt(0).toUpperCase() + periodRaw.slice(1);
  return (
    <div className="map-page">
      <header className="map-head">
        <h1 className="display map-head__title">Мапа рекомендованих медіа</h1>
        <ul className="map-head__facts" aria-label="Коротко про Мапу">
          <li><b className="display num">{fmt(s.total)}</b> {plural(s.total, "медіа", "медіа", "медіа")}</li>
          <li><b className="display num">{s.regionsCovered}</b> {plural(s.regionsCovered, "регіон", "регіони", "регіонів")}</li>
          <li className="map-head__wave">
            {currentWave.sourceUrl ? (
              <a href={currentWave.sourceUrl} target="_blank" rel="noopener" title="Результати хвилі на сайті ІМІ"><span className="map-head__wn"><span className="num">{currentWave.number}</span> хвиля</span>{periodText}<ArrowUpRight size={14} weight="bold" aria-hidden /><span className="sr-only">(результати на сайті ІМІ, нова вкладка)</span></a>
            ) : (<><span className="map-head__wn"><span className="num">{currentWave.number}</span> хвиля</span>{periodText}</>)}
          </li>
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
      >
        <UkraineGeometry />
      </MapExplorer>
    </div>
  );
}
