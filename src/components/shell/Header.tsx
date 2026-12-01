"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";
import config from "@data/config.json";
import { LogoMark } from "./LogoMark";
import { asset } from "@/lib/paths";

const NAV: { href: string; label: string; external?: boolean }[] = [
  { href: "/map/", label: "Мапа" },
  { href: "/methodology/", label: "Методологія" },
  { href: "/about/", label: "Про проєкт" },
];

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Floating white header. The dark pill slides to the active section and a light pill follows
 * the pointer; both move with transform only. A sentinel above the header switches on the
 * frosted-glass layer once the page scrolls, without a scroll handler.
 */
export function Header() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const nav = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);
  const brand = useRef<HTMLAnchorElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  const menu = useRef<HTMLDivElement>(null);
  const burger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const t = window.setTimeout(() => menu.current?.querySelector<HTMLElement>("[data-first]")?.focus(), 380);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); burger.current?.focus(); return; }
      if (e.key !== "Tab" || !menu.current) return;
      const els = [...menu.current.querySelectorAll<HTMLElement>("a[href], button")];
      const first = els[0], last = els[els.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(t); root.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setStuck(!e?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Logo dots hop once on the first load
  useEffect(() => {
    const b = brand.current;
    if (!b) return;
    b.classList.add("is-wave");
    const t = window.setTimeout(() => b.classList.remove("is-wave"), 1100);
    return () => window.clearTimeout(t);
  }, []);

  const isActive = (href: string) => pathname.startsWith(href) || (href === "/map/" && pathname.startsWith("/media/"));

  const place = useCallback((cls: "ind" | "hov", a: HTMLElement | null) => {
    const ul = nav.current;
    if (!ul) return;
    if (!a) { ul.classList.remove(cls === "ind" ? "has-ind" : "has-hov"); return; }
    if (cls === "hov") ul.toggleAttribute("data-gold", a.hasAttribute("data-gold"));
    ul.style.setProperty(`--${cls}-x`, `${a.offsetLeft}px`);
    ul.style.setProperty(`--${cls}-w`, `${a.offsetWidth}px`);
    ul.classList.add(cls === "ind" ? "has-ind" : "has-hov");
  }, []);

  useIso(() => {
    const ul = nav.current;
    if (!ul) return;
    const sync = () => place("ind", ul.querySelector<HTMLElement>('a[aria-current="page"]'));
    sync();
    // Ready for transitions only after the first placement, so the pill doesn't slide in from the left on load
    requestAnimationFrame(() => ul.classList.add("is-live"));
    const ro = new ResizeObserver(sync);
    ro.observe(ul);
    document.fonts?.ready.then(sync).catch(() => {});
    return () => ro.disconnect();
  }, [pathname, place]);

  return (
    <>
      <div ref={sentinel} className="hdr-sentinel" aria-hidden="true" />
      <header className={`top${stuck ? " is-stuck" : ""}`}>
        <div className="top__wrap">
          <span className="top__glass" aria-hidden="true" />
          <div className="hdr">
            <div className="brand-row">
              <Link ref={brand} href="/" className="brand" aria-label="Мапа рекомендованих медіа, головна сторінка">
                <LogoMark height={48} />
              </Link>
              <span className="brand-row__sep" aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="brand-row__eu" src={asset("/brand/eu.svg")!} alt="Фінансується Європейським Союзом" width={272} height={48} />
            </div>
            <nav className="nav" aria-label="Основна навігація">
              <div ref={nav} className="nav__pill" onPointerLeave={() => place("hov", null)}>
                <span className="nav__ind" aria-hidden="true" />
                <span className="nav__hov" aria-hidden="true" />
                <ul>
                {NAV.map((n) => (
                  <li key={n.label}>
                    {n.external ? (
                      <a href={n.href} className="nav__link nav__link--gold" data-gold="" target="_blank" rel="noopener" onPointerEnter={(e) => place("hov", e.currentTarget)}>
                        {n.label}
                        <span className="sr-only">(відкриється в новій вкладці)</span>
                      </a>
                    ) : (
                      <Link href={n.href} className="nav__link" aria-current={isActive(n.href) ? "page" : undefined} onPointerEnter={(e) => place("hov", e.currentTarget)}>
                        {n.label}
                      </Link>
                    )}
                  </li>
                ))}
                </ul>
              </div>
            </nav>
            <button ref={burger} className="round hdr__menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen(true)}>
              <span className="burger" aria-hidden="true"><i /><i /><i /></span>
              <span className="sr-only">Відкрити меню</span>
            </button>
          </div>
        </div>
      </header>

      {/* Phones and tablets: full-screen blue menu that grows out of the burger button */}
      <div ref={menu} id="mobile-nav" className={`mmenu${open ? " is-open" : ""}`} role="dialog" aria-modal="true" aria-label="Меню" aria-hidden={!open} inert={!open}>
        <div className="mmenu__wrap">
          <div className="mmenu__bar">
            <Link href="/" className="brand mmenu__brand" aria-label="Мапа рекомендованих медіа, головна сторінка" onClick={() => setOpen(false)}>
              <LogoMark height={40} />
            </Link>
            <button type="button" className="round mmenu__close" onClick={() => { setOpen(false); burger.current?.focus(); }}>
              <span className="burger is-x" aria-hidden="true"><i /><i /><i /></span>
              <span className="sr-only">Закрити меню</span>
            </button>
          </div>
          <nav aria-label="Основна навігація" className="mmenu__nav">
            <ul>
              {[...NAV, { href: "/why/", label: "Чому медіа немає на Мапі" }].map((n, i) => (
                <li key={n.label} style={{ ["--i" as string]: i }}>
                  <Link href={n.href} data-first={i === 0 ? "" : undefined} aria-current={isActive(n.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                    <span>{n.label}</span>
                    <ArrowRight size={24} weight="bold" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mmenu__foot" style={{ ["--i" as string]: 5 }}>
            <div className="mmenu__links">
              <a className="mmenu__wl" href={config.whiteListUrl} target="_blank" rel="noopener">Білий список ІМІ <ArrowUpRight size={16} weight="bold" aria-hidden /><span className="sr-only">(нова вкладка)</span></a>
              <a className="btn-glass" href={config.imiUrl} target="_blank" rel="noopener">imi.org.ua <ArrowUpRight size={16} weight="bold" aria-hidden /><span className="sr-only">(нова вкладка)</span></a>
            </div>
            <a className="mmenu__mail" href={`mailto:${config.reportEmail}`}><EnvelopeSimple size={18} weight="bold" aria-hidden /> {config.reportEmail}</a>
            <span className="mmenu__eu">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset("/brand/eu.svg")!} alt="Фінансується Європейським Союзом" width={204} height={36} />
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
