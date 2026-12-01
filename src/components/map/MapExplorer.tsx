"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MagnifyingGlass, X, SlidersHorizontal, DownloadSimple, ArrowUpRight, ListBullets } from "@phosphor-icons/react/dist/ssr";
import { search } from "@/lib/search";
import { SCALE, colorOf } from "@/lib/scale";
import { fmt, MEDIA_TYPE_LABEL, plural } from "@/lib/text";
import { BASE } from "@/lib/paths";
import type { MediaType } from "@/lib/schema";
import { Select } from "@/components/ui/Select";
import { Segmented } from "@/components/ui/Segmented";
import { Dialog } from "@/components/ui/Dialog";
import { WhiteListMark } from "@/components/icons";
import { MediaCard } from "@/components/media/MediaCard";
import { ProfileBody, type ProfileContext, type ProfileData } from "@/components/media/ProfileBody";
import type { ClientItem } from "@/components/media/types";
import { RingLayers } from "./RingLayers";

type RegionLite = { id: string; name: string; shortName: string; locative: string };
type WhiteOnly = { id: string; name: string; domain: string | null; q: string };
type Sort = "az" | "za" | "new" | "old";
type State = { q: string; type: "all" | MediaType; scope: "all" | "regional" | "national"; region: string; sort: Sort };

const DEFAULT: State = { q: "", type: "all", scope: "all", region: "", sort: "az" };
const TYPES: MediaType[] = ["online", "radio", "tv", "investigative"];
const TYPE_PARAM: Record<string, MediaType> = { online: "online", radio: "radio", tv: "tv", investigative: "investigative" };
const SORT_LABEL: Record<Sort, string> = { az: "За назвою А–Я", za: "За назвою Я–А", new: "Нещодавно додані", old: "Раніше додані" };

function readUrl(regions: RegionLite[]): State & { media: string | null } {
  const p = new URLSearchParams(window.location.search);
  const type = TYPE_PARAM[p.get("type") ?? ""] ?? "all";
  const scope = p.get("scope") === "regional" || p.get("scope") === "national" ? (p.get("scope") as State["scope"]) : "all";
  const region = regions.some((r) => r.id === p.get("region")) ? p.get("region")! : "";
  const sort = (["az", "za", "new", "old"] as const).find((s) => s === p.get("sort")) ?? "az";
  return { q: (p.get("q") ?? "").slice(0, 80), type, scope, region, sort, media: p.get("media") };
}
function writeUrl(s: State, media: string | null) {
  const p = new URLSearchParams();
  if (s.region) p.set("region", s.region);
  if (s.type !== "all") p.set("type", s.type);
  if (s.scope !== "all") p.set("scope", s.scope);
  if (s.q) p.set("q", s.q);
  if (s.sort !== "az") p.set("sort", s.sort);
  if (media) p.set("media", media);
  const qs = p.toString();
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? "?" + qs : ""}`);
}

/** Number that rolls to its new value (≈0.5 s, ease-out). Instant with reduced motion. */
function useRolling(target: number) {
  const [v, setV] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setV(target); from.current = target; return; }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / 520);
      const e = 1 - Math.pow(1 - k, 3);
      const n = Math.round(a + (target - a) * e);
      setV(n);
      from.current = n;
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

export function MapExplorer(props: {
  items: ClientItem[];
  whiteOnly: WhiteOnly[];
  regions: RegionLite[];
  anchors: Record<string, { cx: number; cy: number }>;
  ctx: ProfileContext;
  waveNumber: number;
  waveLabel: string;
  dataDate: string;
  children: React.ReactNode;
}) {
  const { items, whiteOnly, regions, anchors, ctx } = props;
  const [s, setS] = useState<State>(DEFAULT);
  const [ready, setReady] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [profileError, setProfileError] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [view, setView] = useState<"map" | "list">("map");
  const [hover, setHover] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const regionName = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);

  useEffect(() => {
    const u = readUrl(regions);
    setS({ q: u.q, type: u.type, scope: u.scope, region: u.region, sort: u.sort });
    if (u.media) setOpenSlug(u.media);
    setReady(true);
  }, [regions]);
  useEffect(() => { if (ready) writeUrl(s, openSlug); }, [s, openSlug, ready]);

  const set = useCallback(<K extends keyof State>(k: K, v: State[K]) => setS((p) => ({ ...p, [k]: v })), []);

  // Filtering. Region counts ignore the region filter itself so the map shows where results are.
  const byQuery = useMemo(() => search(items, s.q), [items, s.q]);
  const passType = (m: ClientItem, t = s.type) => t === "all" || m.type === t;
  const passScope = (m: ClientItem, sc = s.scope) => sc === "all" || m.coverage === sc;
  const passRegion = (m: ClientItem, r = s.region) => !r || m.region === r;
  const base = useMemo(() => byQuery.filter((m) => passType(m) && passScope(m)), [byQuery, s.type, s.scope]); // eslint-disable-line react-hooks/exhaustive-deps
  const counts = useMemo(() => {
    const c: Record<string, number> = Object.fromEntries(regions.map((r) => [r.id, 0]));
    for (const m of base) if (m.region) c[m.region] = (c[m.region] ?? 0) + 1;
    return c;
  }, [base, regions]);
  const results = useMemo(() => {
    const r = base.filter((m) => passRegion(m));
    const by = (a: ClientItem, b: ClientItem) => a.name.localeCompare(b.name, "uk");
    const date = (m: ClientItem) => m.added ?? "";
    const sorted = s.q && s.sort === "az" ? r : [...r].sort(s.sort === "za" ? (a, b) => -by(a, b) : s.sort === "new" ? (a, b) => date(b).localeCompare(date(a)) || by(a, b) : s.sort === "old" ? (a, b) => date(a).localeCompare(date(b)) || by(a, b) : by);
    return sorted;
  }, [base, s.region, s.sort, s.q]); // eslint-disable-line react-hooks/exhaustive-deps
  const typeCounts = useMemo(() => {
    const pool = byQuery.filter((m) => passScope(m) && passRegion(m));
    return Object.fromEntries([["all", pool.length], ...TYPES.map((t) => [t, pool.filter((m) => m.type === t).length])]) as Record<string, number>;
  }, [byQuery, s.scope, s.region]); // eslint-disable-line react-hooks/exhaustive-deps
  const scopeCounts = useMemo(() => {
    const pool = byQuery.filter((m) => passType(m) && passRegion(m));
    return { all: pool.length, regional: pool.filter((m) => m.coverage === "regional").length, national: pool.filter((m) => m.coverage === "national").length };
  }, [byQuery, s.type, s.region]); // eslint-disable-line react-hooks/exhaustive-deps
  const whiteHits = useMemo(() => (s.q.trim().length >= 2 ? search(whiteOnly, s.q) : []), [whiteOnly, s.q]);

  useEffect(() => { listRef.current?.scrollTo({ top: 0 }); }, [s.region, s.type, s.scope, s.sort]);

  const filtersActive = s.type !== "all" || s.scope !== "all" || !!s.region || !!s.q;
  const regionObj = s.region ? regionName.get(s.region) : undefined;
  const heading = regionObj
    ? `${fmt(results.length)} ${plural(results.length, "медіа", "медіа", "медіа")} ${regionObj.locative}`
    : `${fmt(results.length)} ${plural(results.length, "рекомендоване медіа", "рекомендовані медіа", "рекомендованих медіа")}`;

  // Map interaction via event delegation on the server-rendered geometry.
  // Hover state changes only when the pointer crosses into another region, never on every move.
  const regionFrom = (t: EventTarget | null) => (t instanceof Element ? t.closest<SVGPathElement>("[data-region]")?.dataset.region ?? null : null);
  const select = (id: string) => setS((p) => ({ ...p, region: p.region === id ? "" : id }));
  const onMapClick = (e: React.MouseEvent) => { const id = regionFrom(e.target); if (id) select(id); };
  const onMapKey = (e: React.KeyboardEvent) => { const id = regionFrom(e.target); if (id && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); select(id); } };
  const onOver = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const id = regionFrom(e.target);
    setHover((h) => (h === id ? h : id));
  };
  const onFocus = (e: React.FocusEvent) => { const id = regionFrom(e.target); if (id) setHover(id); };

  // Keep aria-pressed on paths in sync and pause ring motion off-screen
  useEffect(() => {
    stageRef.current?.querySelectorAll<SVGPathElement>("[data-region]").forEach((p) => {
      p.setAttribute("aria-pressed", String(p.dataset.region === s.region));
      const r = regionName.get(p.dataset.region!);
      if (r) p.setAttribute("aria-label", `${r.name}: ${counts[r.id] ?? 0} ${plural(counts[r.id] ?? 0, "медіа", "медіа", "медіа")}`);
    });
  }, [s.region, counts, regionName]);
  const fillCss = useMemo(() => {
    return Object.entries(counts).map(([id, n]) => `.explorer [data-region="${id}"]{fill:${colorOf(n)}}`).join("");
  }, [counts]);

  // Profile drawer
  useEffect(() => {
    if (!openSlug) { setProfile(null); return; }
    let alive = true;
    setProfileError(false);
    fetch(`${BASE}/data/media/${encodeURIComponent(openSlug)}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: ProfileData) => alive && setProfile(d))
      .catch(() => alive && setProfileError(true));
    return () => { alive = false; };
  }, [openSlug]);

  const exportCsv = () => {
    const esc = (v: string | null | undefined) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [
      ["Назва", "Тип", "Масштаб", "Область", "Населений пункт", "Сайт", "Білий список ІМІ"].map(esc).join(","),
      ...results.map((m) => [m.name, MEDIA_TYPE_LABEL[m.type], m.coverage === "national" ? "Загальнонаціональне" : "Регіональне", m.region ? regionName.get(m.region)?.name : "", m.locality, m.site, m.wl ? "так" : ""].map(esc).join(",")),
      "",
      esc(`Мапа рекомендованих медіа, Інститут масової інформації. Хвиля ${props.waveNumber}, ${props.waveLabel}. Вибірку сформовано ${new Date().toLocaleDateString("uk-UA")}. Джерело: ${window.location.href}`),
    ];
    const blob = new Blob(["﻿" + rows.join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `recommended-media${s.region ? "-" + s.region : ""}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const regionOptions = [{ value: "", label: "Усі регіони", hint: String(base.length) }, ...regions.map((r) => ({ value: r.id, label: r.name, hint: String(counts[r.id] ?? 0) }))];
  const typeOptions = [{ value: "all", label: "Усі медіа", count: typeCounts.all }, ...TYPES.map((t) => ({ value: t, label: t === "investigative" ? "Центри розслідувань" : MEDIA_TYPE_LABEL[t], count: typeCounts[t] }))];
  const scopeOptions = [{ value: "all", label: "Усі", count: scopeCounts.all }, { value: "regional", label: "Регіональні", count: scopeCounts.regional }, { value: "national", label: "Загальнонаціональні", count: scopeCounts.national }];
  const sortOptions = (Object.keys(SORT_LABEL) as Sort[]).map((k) => ({ value: k, label: SORT_LABEL[k] }));
  const hoverRegion = hover ? regionName.get(hover) : undefined;
  // Outline paths for hover and selection are read from the server-rendered geometry, not bundled twice
  const pathD = (id: string) => (ready && typeof document !== "undefined" ? document.getElementById(`r-${id}`)?.getAttribute("d") ?? null : null);

  const chips: { key: string; label: string; clear: () => void }[] = [];
  if (s.q) chips.push({ key: "q", label: `«${s.q}»`, clear: () => set("q", "") });
  if (s.region) chips.push({ key: "r", label: regionObj?.name ?? s.region, clear: () => set("region", "") });
  if (s.type !== "all") chips.push({ key: "t", label: MEDIA_TYPE_LABEL[s.type], clear: () => set("type", "all") });
  if (s.scope !== "all") chips.push({ key: "s", label: s.scope === "national" ? "Загальнонаціональні" : "Регіональні", clear: () => set("scope", "all") });

  const shown = useRolling(results.length);
  const listKey = `${s.region}|${s.type}|${s.scope}|${s.sort}`;
  const cards = useMemo(
    () =>
      results.length ? (
        <ul className="cards" key={listKey}>
          {results.map((m, i) => (
            <li key={m.id} style={i < 14 ? { ["--i" as string]: i } : undefined} className={i < 14 ? "is-cascade" : undefined}>
              <MediaCard m={m} regionName={m.region ? regionName.get(m.region)?.name ?? null : null} onOpen={setOpenSlug} />
            </li>
          ))}
        </ul>
      ) : null,
    [results, listKey, regionName],
  );
  const pin = (id: string) => ({ left: `${anchors[id]!.cx / 10}%`, top: `${(anchors[id]!.cy / 679) * 100}%` });
  const edge = (id: string) => (anchors[id]!.cx < 170 ? "l" : anchors[id]!.cx > 830 ? "r" : undefined);
  const nounFor = (n: number) => plural(n, "медіа", "медіа", "медіа");

  return (
    <div className="explorer" data-list={view === "list" || s.region || s.q ? "open" : "closed"} data-ready={ready ? "true" : "false"}>
      <style>{fillCss}</style>

      <div className="explorer__toolbar">
        <div className="search">
          <MagnifyingGlass size={20} weight="bold" aria-hidden className="search__icon" />
          <label htmlFor="map-q" className="sr-only">Знайти медіа</label>
          <input id="map-q" type="search" placeholder="Знайти медіа" autoComplete="off" spellCheck={false} value={s.q} onChange={(e) => set("q", e.target.value.slice(0, 80))} />
          {s.q ? <button type="button" className="search__clear" onClick={() => set("q", "")}><X size={16} weight="bold" aria-hidden /><span className="sr-only">Очистити пошук</span></button> : null}
        </div>
        <div className="explorer__types">
          <Segmented legend="Тип медіа" value={s.type} options={typeOptions} onChange={(v) => set("type", v as State["type"])} />
        </div>
        <div className="explorer__desk-filters">
          <Segmented legend="Масштаб діяльності" value={s.scope} options={scopeOptions} onChange={(v) => set("scope", v as State["scope"])} />
          <Select label="Оберіть область" hideLabel value={s.region} options={regionOptions} onChange={(v) => set("region", v)} className="explorer__region" />
          {filtersActive ? (
            <button type="button" className="btn-line explorer__reset" onClick={() => setS(DEFAULT)}>
              <X size={16} weight="bold" aria-hidden /> Скинути фільтри
            </button>
          ) : null}
        </div>
        <button type="button" className="btn-line explorer__more" onClick={() => setSheet(true)} aria-haspopup="dialog">
          <SlidersHorizontal size={18} weight="bold" aria-hidden /> Фільтри
          {s.scope !== "all" || s.region || s.sort !== "az" ? <span className="dot" aria-label="активні" /> : null}
        </button>
      </div>
      {chips.length ? (
        <div className="explorer__chips" aria-label="Активні фільтри">
          {chips.map((c) => (
            <button key={c.key} type="button" className="fchip" onClick={c.clear}>
              {c.label}
              <span className="fchip__x"><X size={12} weight="bold" aria-hidden /></span>
              <span className="sr-only">Прибрати фільтр</span>
            </button>
          ))}
          <button type="button" className="textbtn" onClick={() => setS(DEFAULT)}>Скинути всі</button>
        </div>
      ) : null}

      <div className="explorer__work">
        <section className="explorer__map" aria-labelledby="map-h">
          <h2 id="map-h" className="sr-only">Мапа областей</h2>
          <div ref={stageRef} className="stage" onPointerOver={onOver} onPointerLeave={() => setHover(null)} onClick={onMapClick} onKeyDown={onMapKey} onFocus={onFocus} onBlur={() => setHover(null)}>
            <div className="ua-map" data-selected={s.region || undefined} data-motion>
              <RingLayers />
              {props.children}
              <svg className="ua-map__overlay" viewBox="0 0 1000 679" aria-hidden="true">
                <defs>
                  <filter id="lift" x="-20%" y="-20%" width="140%" height="150%">
                    <feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#1b1060" floodOpacity=".35" />
                  </filter>
                </defs>
                {hover && hover !== s.region && pathD(hover) ? <path key={`h-${hover}`} d={pathD(hover)!} className="ua-map__hover" /> : null}
                {s.region && pathD(s.region) ? <path key={`s-${s.region}`} d={pathD(s.region)!} className="ua-map__selected" filter="url(#lift)" /> : null}
              </svg>
              {s.region && anchors[s.region] ? (
                <span key={`p-${s.region}`} className="pin" style={pin(s.region)} data-edge={edge(s.region)} aria-hidden="true">
                  <span className="pin__pulse" />
                  <span className="pin__dot" />
                  <span className="pin__label">
                    {regionObj?.shortName ?? regionObj?.name}
                    <span className="pin__n num">{counts[s.region] ?? 0}</span>
                  </span>
                </span>
              ) : null}
              {hover && hover !== s.region && hoverRegion && anchors[hover] ? (
                <span key={`t-${hover}`} className="tip" style={pin(hover)} data-edge={edge(hover)} role="presentation">
                  {hoverRegion.shortName}
                  <span className="tip__n num">{counts[hover] ?? 0}</span>
                </span>
              ) : null}
            </div>
          </div>

          <div id="region-details" className="explorer__region-bar">
            {regionObj ? (
              <>
                <p className="explorer__region-name"><strong>{regionObj.name}</strong><span className="count-pill num">{counts[regionObj.id] ?? 0} {nounFor(counts[regionObj.id] ?? 0)}</span></p>
                <button type="button" className="btn-line btn-line--sm" onClick={() => set("region", "")}>Усі регіони</button>
              </>
            ) : (
              <p className="explorer__hint">Натисніть на область, щоб побачити її медіа</p>
            )}
          </div>

          <div className="legend" aria-label="Легенда мапи">
            <ul className="legend__scale">
              {SCALE.map((b) => (
                <li key={b.label}><span className="legend__swatch" style={{ background: b.color }} /><span className="num">{b.label}</span></li>
              ))}
            </ul>
            <p className="legend__note">Колір показує кількість рекомендованих медіа в області, а не їхню якість</p>
          </div>

          <details className="region-list">
            <summary>Усі області списком</summary>
            <ul>
              <li><button type="button" aria-pressed={!s.region} onClick={() => set("region", "")}>Усі регіони <span className="num">{base.length}</span></button></li>
              {regions.map((r) => (
                <li key={r.id}><button type="button" aria-pressed={s.region === r.id} onClick={() => set("region", r.id)}>{r.name} <span className="num">{counts[r.id] ?? 0}</span></button></li>
              ))}
            </ul>
          </details>
        </section>

        <section className="explorer__panel" aria-labelledby="results-h">
          <div className="explorer__panel-head">
            <h2 id="results-h" className="explorer__count" aria-live="polite">
              <span className="sr-only">{heading}</span>
              <span aria-hidden="true" className="explorer__count-v">
                <span className="display num explorer__count-n">{fmt(shown)}</span>
                <span className="explorer__count-t">
                  {regionObj ? <>{nounFor(results.length)} <b>{regionObj.locative}</b></> : plural(results.length, "рекомендоване медіа", "рекомендовані медіа", "рекомендованих медіа")}
                </span>
              </span>
            </h2>
            <Select label="Сортування" hideLabel value={s.sort} options={sortOptions} onChange={(v) => set("sort", v as Sort)} className="explorer__sort" />
            {view === "list" && !s.region && !s.q ? <button type="button" className="textbtn explorer__hide" onClick={() => setView("map")}>Сховати список</button> : null}
          </div>
          <div ref={listRef} className="explorer__list scroll-y" tabIndex={-1}>
            {whiteHits.length ? (
              <div className="white-hits">
                {whiteHits.map((w) => (
                  <a key={w.id} className="white-hit" href={ctx.whiteListUrl} target="_blank" rel="noopener">
                    <WhiteListMark size={44} className="white-hit__mark" />
                    <span>
                      <strong>{w.name}</strong>
                      <span>Це медіа представлене в Білому списку ІМІ</span>
                    </span>
                    <span className="go go--sm go--ink"><ArrowUpRight size={16} weight="bold" aria-hidden /></span>
                  </a>
                ))}
              </div>
            ) : null}
            {cards ?? (whiteHits.length ? (
              <div className="empty">
                <p className="empty__title display">На Мапі цього медіа немає</p>
                <p>Воно є в Білому списку ІМІ. Це два різні переліки з різними правилами відбору</p>
                <Link className="btn-line btn-line--sm" href="/why/">Чому медіа немає на Мапі</Link>
              </div>
            ) : (
              <div className="empty">
                <p className="empty__title display">За вашими фільтрами медіа не знайдено</p>
                <p>Спробуйте змінити параметри пошуку або переглянути всі регіони</p>
                <button type="button" className="btn-line btn-line--sm" onClick={() => setS(DEFAULT)}>Скинути всі фільтри</button>
              </div>
            ))}
            {results.length ? (
              <div className="explorer__foot">
                <button type="button" className="btn-line btn-line--sm" onClick={exportCsv}><DownloadSimple size={16} weight="bold" aria-hidden /> Завантажити вибірку (CSV)</button>
                <p>Дані станом на {props.dataDate}</p>
              </div>
            ) : null}
          </div>
        </section>
      </div>

      {/* Phones: the list sits under the map and opens by itself once a region is chosen or a search is typed */}
      {view !== "list" && !s.region && !s.q ? (
        <div className="explorer__mobile-switch">
          <button type="button" className="btn-ink" onClick={() => setView("list")}>
            <ListBullets size={18} weight="bold" aria-hidden /> Усі медіа списком <span className="seg__n num">{results.length}</span>
          </button>
        </div>
      ) : null}

      <Dialog open={sheet} onClose={() => setSheet(false)} title="Фільтри" variant="sheet">
        <div className="sheet">
          <h2 className="display sheet__title">Фільтри</h2>
          <div className="sheet__group">
            <p className="sheet__label">Масштаб діяльності</p>
            <Segmented legend="Масштаб діяльності" value={s.scope} options={scopeOptions} onChange={(v) => set("scope", v as State["scope"])} />
          </div>
          <div className="sheet__group">
            <Select label="Регіон" value={s.region} options={regionOptions} onChange={(v) => set("region", v)} />
          </div>
          <div className="sheet__group">
            <Select label="Сортування" value={s.sort} options={sortOptions} onChange={(v) => set("sort", v as Sort)} />
          </div>
          <div className="sheet__actions">
            <button type="button" className="btn-line" onClick={() => setS({ ...DEFAULT, q: s.q })}>Скинути</button>
            <button type="button" className="btn-ink" onClick={() => setSheet(false)}>Показати {results.length}</button>
          </div>
        </div>
      </Dialog>

      <Dialog open={!!openSlug} onClose={() => setOpenSlug(null)} title={profile?.media.name ?? "Профіль медіа"} labelledBy={profile ? "drawer-h" : undefined}>
        {profile ? (
          <ProfileBody data={profile} ctx={ctx} headingId="drawer-h" />
        ) : profileError ? (
          <div className="empty"><p className="empty__title display">Профіль не знайдено</p><p>Можливо, медіа більше не входить до актуального переліку</p></div>
        ) : (
          <div className="skeleton-profile" aria-busy="true" aria-label="Завантаження профілю"><span /><span /><span /><span /></div>
        )}
      </Dialog>
    </div>
  );
}
