import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { UkraineGeometry } from "@/components/map/UkraineGeometry";
import { RingLayers } from "@/components/map/RingLayers";
import { WhiteListMark } from "@/components/icons";
import { site, stats } from "@/lib/site";
import { fmt, plural } from "@/lib/text";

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
      <h1 className="sr-only">Мапа рекомендованих медіа та Білий список ІМІ</h1>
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
            <span className="duo__seal" data-motion>
              <svg className="duo__seal-rings" viewBox="0 0 600 600">
                <circle cx="300" cy="300" r="220" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeDasharray="190 40 50 40 300 40 120 40 360 202" />
                <circle cx="300" cy="300" r="286" fill="none" stroke="currentColor" strokeOpacity=".6" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 16" />
              </svg>
              <span className="duo__seal-mark"><WhiteListMark size={240} /></span>
            </span>
          </span>
          <span className="duo__body">
            <span className="duo__title display">Білий список ІМІ</span>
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
