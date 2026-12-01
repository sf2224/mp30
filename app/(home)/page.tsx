import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { UkraineGeometry } from "@/components/map/UkraineGeometry";
import { RingLayers } from "@/components/map/RingLayers";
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
            <svg className="duo__imi" viewBox="0 0 502.3 502.3" role="presentation">
              <defs>
                <mask id="imi-cut" maskUnits="userSpaceOnUse" x="0" y="0" width="502.3" height="502.3">
                  <rect width="502.3" height="502.3" rx="98.3" fill="#fff" />
                  <path d="M330.4,201.9h64.4v207.7h-60.2v-132.7l-82.8,101.5h-3l-82.8-101.5v132.7h-58.5v-207.7h66.2l78,99.7,78.6-99.7h.1Z" fill="#000" />
                  <circle cx="140.7" cy="126" r="33.2" fill="#000" />
                  <circle cx="251" cy="125.95" r="33.2" fill="#000" />
                  <circle cx="361.5" cy="126" r="33.2" fill="#000" />
                </mask>
              </defs>
              <rect width="502.3" height="502.3" rx="98.3" fill="#fff" mask="url(#imi-cut)" />
            </svg>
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
