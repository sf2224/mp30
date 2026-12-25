import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { UkraineGeometry } from "@/components/map/UkraineGeometry";
import { RingLayers } from "@/components/map/RingLayers";
import { site, stats } from "@/lib/site";
import { WhiteListLogo } from "@/components/icons";
import { fmt, plural } from "@/lib/text";

/** Sparkles around the White List shield: cos, sin, the shield's outline in that direction (1 = half its height),
 *  distance (0..1 of the free space), size in % of the shield, delay s, 1 if it sits at the side */
const SPARKS: [number, number, number, number, number, number, 0 | 1][] = [[-0.9063, -0.4226, 0.9057, 0.35, 8.5, 0, 1], [0.2419, -0.9703, 0.9461, 0.6, 5.5, 3.1, 0], [0.7431, -0.6691, 1.0466, 0.25, 10, 1.4, 1], [0.9816, -0.1908, 0.8362, 0.9, 5, 5, 1], [0.9563, 0.2924, 0.8165, 0.4, 7.5, 2.2, 1], [0.6820, 0.7314, 0.8259, 0.75, 6, 6.1, 1], [-0.2756, 0.9613, 0.8689, 0.6, 5.5, 0.7, 0], [-0.7660, 0.6428, 0.8274, 0.8, 5, 4.3, 1], [-0.9877, 0.1564, 0.8141, 0.65, 7, 3.7, 1], [-0.6561, -0.7547, 0.9681, 0.7, 6, 5.6, 1]];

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
              {SPARKS.map(([c, sn, f, t, size, d, side], i) => (
                <i key={i} className={`sparkle${side ? " sparkle--side" : ""}`} style={{ ["--c" as string]: c, ["--sn" as string]: sn, ["--f" as string]: f, ["--t" as string]: t, ["--s" as string]: size, ["--d" as string]: `${d}s` }}>
                  <svg viewBox="0 0 24 24"><path d="M12 0C12.7 7.6 16.4 11.3 24 12 16.4 12.7 12.7 16.4 12 24 11.3 16.4 7.6 12.7 0 12 7.6 11.3 11.3 7.6 12 0Z" /></svg>
                </i>
              ))}
              <WhiteListLogo className="duo__logo" />
            </span>
          </span>
          <span className="duo__body">
            <span className="duo__title display">Список прозорих та відповідальних медіа</span>
            <span className="duo__foot">
              <span className="duo__figure">
                <span className="duo__num display num">{wl.count}</span>
                <span className="duo__cap">{plural(wl.count, "загальнонаціональне онлайн-медіа", "загальнонаціональні онлайн-медіа", "загальнонаціональних онлайн-медіа")}</span>
              </span>
              <span className="go go--blue"><ArrowUpRight size={24} weight="bold" aria-hidden /></span>
            </span>
          </span>
          <span className="sr-only">(відкриється в новій вкладці)</span>
        </a>
      </div>
    </div>
  );
}
