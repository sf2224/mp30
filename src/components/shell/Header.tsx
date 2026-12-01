"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { List, X, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { LogoMark } from "./LogoMark";
import config from "@data/config.json";

const NAV = [
  { href: "/map/", label: "Мапа" },
  { href: config.whiteListUrl, label: "Білий список", external: true },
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
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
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
            <Link ref={brand} href="/" className="brand" aria-label="Мапа рекомендованих медіа, головна сторінка">
              <LogoMark height={48} />
            </Link>
            <nav className="nav" aria-label="Основна навігація">
              <div ref={nav} className="nav__pill" onPointerLeave={() => place("hov", null)}>
                <span className="nav__ind" aria-hidden="true" />
                <span className="nav__hov" aria-hidden="true" />
                <ul>
                {NAV.map((n) => (
                  <li key={n.label}>
                    {n.external ? (
                      <a href={n.href} className="nav__link" target="_blank" rel="noopener" onPointerEnter={(e) => place("hov", e.currentTarget)}>
                        <span className="nav__gold" aria-hidden="true" />
                        {n.label}
                        <ArrowUpRight size={14} weight="bold" aria-hidden />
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
            <button className="round hdr__menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)}>
              {open ? <X size={20} weight="bold" aria-hidden /> : <List size={20} weight="bold" aria-hidden />}
              <span className="sr-only">{open ? "Закрити меню" : "Відкрити меню"}</span>
            </button>
          </div>
          {open ? (
            <div id="mobile-nav" className="mnav">
              <ul>
                {NAV.map((n, i) => (
                  <li key={n.label} style={{ ["--i" as string]: i }}>
                    {n.external ? (
                      <a href={n.href} target="_blank" rel="noopener">
                        <span className="nav__gold" aria-hidden="true" />
                        {n.label} <ArrowUpRight size={16} weight="bold" aria-hidden />
                      </a>
                    ) : (
                      <Link href={n.href} aria-current={isActive(n.href) ? "page" : undefined}>
                        {n.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      </header>
    </>
  );
}
