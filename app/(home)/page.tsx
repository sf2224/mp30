import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { UkraineGeometry } from "@/components/map/UkraineGeometry";
import { RingLayers } from "@/components/map/RingLayers";
import { site, stats } from "@/lib/site";
import { WhiteListMark } from "@/components/icons";
import { fmt, plural } from "@/lib/text";

/** Four-pointed sparkles around the IMI mark: x %, y %, size px, delay s */
const SPARKS: [number, number, number, number][] = [[18, 22, 40, 0.0], [80, 16, 26, 0.6], [86, 62, 48, 1.2], [12, 70, 24, 1.8], [66, 88, 31, 0.9], [30, 92, 19, 2.4], [73, 30, 17, 2.0], [24, 48, 14, 1.5], [92, 40, 19, 0.3], [50, 6, 22, 2.7], [71, 26, 36, 0.45]];

/** Home: two large pills, nothing else. Each pill is one link. */
export default function Home() {
  const s = stats();
  const wl = site.whitelist.period;
  // On the violet pill each region is white, denser where there are more media
  const shade = (n: number) => (n === 0 ? 0.16 : n < 5 ? 0.34 : n < 10 ? 0.52 : n < 20 ? 0.74 : 0.95);
  const css = Object.entries(s.byRegion)
    .filter(([id]) => /^[a-z-]+$/.test(id))
    .map(([id, n]) => `.duo [data-region="${id}"]{fill-opacity:${shade(n)}}`)
    .join("");

  return (
    <div className="home home--full">
      <h1 className="sr-only">Мапа рекомендованих медіа та Список прозорих і відповідальних медіа ІМІ</h1>
      <style>{css}</style>
      <div className="duo">
        <Link href="/map/" className="duo__pill duo__pill--map">
          <span className="duo__visual duo__visual--map" aria-hidden="true">
            <span className="ua-map ua-map--home" data-motion>
              <RingLayers />
              <UkraineGeometry idPrefix="home" interactive={false} />
            </span>
          </span>
          <span className="duo__body">
            <span className="duo__title display">Мапа рекомендованих медіа</span>
            <span className="duo__foot">
              <span className="duo__figure">
                <span className="duo__num display num">{fmt(s.total)}</span>
                <span className="duo__cap">{plural(s.total, "медіа", "медіа", "медіа")} у {s.regionsCovered} {plural(s.regionsCovered, "регіоні", "регіонах", "регіонах")}</span>
              </span>
              <span className="go go--light"><ArrowRight size={24} weight="bold" aria-hidden /></span>
            </span>
          </span>
        </Link>

        <a href={site.config.whiteListUrl} className="duo__pill duo__pill--white" target="_blank" rel="noopener">
          <span className="duo__visual duo__visual--white" aria-hidden="true">
            <span className="sparkles" data-motion>
              {SPARKS.map(([x, y, s, d], i) => (
                <i key={i} className="sparkle" style={{ left: `${x}%`, top: `${y}%`, ["--s" as string]: `${s}px`, ["--d" as string]: `${d}s` }}>
                  <svg viewBox="0 0 24 24"><path d="M12 0C12.7 7.6 16.4 11.3 24 12 16.4 12.7 12.7 16.4 12 24 11.3 16.4 7.6 12.7 0 12 7.6 11.3 11.3 7.6 12 0Z" /></svg>
                </i>
              ))}
              <WhiteListMark size={480} className="duo__imi" />
            </span>
          </span>
          <span className="duo__body">
            <span className="duo__title display">Список прозорих та відповідальних медіа</span>
            <span className="duo__foot">
              <span className="duo__figure">
                <span className="duo__num display num">{wl.count}</span>
                <span className="duo__cap">{plural(wl.count, "загальнонаціональне онлайн-медіа", "загальнонаціональні онлайн-медіа", "загальнонаціональних онлайн-медіа")}</span>
              </span>
              <span className="go go--ink"><ArrowUpRight size={24} weight="bold" aria-hidden /></span>
            </span>
          </span>
          <span className="sr-only">(відкриється в новій вкладці)</span>
        </a>
      </div>
    </div>
  );
}
