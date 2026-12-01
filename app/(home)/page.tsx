import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { UkraineGeometry } from "@/components/map/UkraineGeometry";
import { RingLayers } from "@/components/map/RingLayers";
import { site, stats } from "@/lib/site";
import { WhiteListMark } from "@/components/icons";
import { fmt, plural } from "@/lib/text";

/** Sparkles on a ring around the IMI mark: cos, sin, edge factor of the square, distance (0..1 of the free ring), size px, delay s */
const SPARKS: [number, number, number, number, number, number][] = [[-0.866, -0.5, 1.1547, 0.55, 34, 0.0], [-0.2588, -0.9659, 1.0353, 0.85, 22, 3.1], [0.4695, -0.8829, 1.1326, 0.35, 40, 1.4], [0.9397, -0.342, 1.0642, 0.9, 20, 5.0], [0.9511, 0.309, 1.0515, 0.5, 30, 2.2], [0.5736, 0.8192, 1.2208, 0.8, 24, 6.1], [-0.1736, 0.9848, 1.0154, 0.4, 36, 0.7], [-0.766, 0.6428, 1.3054, 0.95, 18, 4.3], [-0.9962, -0.0872, 1.0038, 0.45, 28, 3.7], [-0.7431, -0.6691, 1.3456, 0.75, 24, 5.6]];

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
              {SPARKS.map(([c, sn, f, t, size, d], i) => (
                <i key={i} className="sparkle" style={{ ["--c" as string]: c, ["--sn" as string]: sn, ["--f" as string]: f, ["--t" as string]: t, ["--s" as string]: `${size}px`, ["--d" as string]: `${d}s` }}>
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
