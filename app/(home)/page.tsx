import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { UkraineGeometry } from "@/components/map/UkraineGeometry";
import { RingLayers } from "@/components/map/RingLayers";
import { site, stats } from "@/lib/site";
import { WhiteListMark } from "@/components/icons";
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
            <WhiteListMark size={480} className="duo__imi" />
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
