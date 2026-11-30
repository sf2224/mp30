"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { List, X, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { ImiLogo } from "./Logo";
import config from "@data/config.json";

const NAV = [
  { href: "/", label: "Головна" },
  { href: "/map/", label: "Мапа" },
  { href: config.whiteListUrl, label: "Білий список", external: true },
  { href: "/methodology/", label: "Методологія" },
  { href: "/about/", label: "Про проєкт" },
];

export function Header() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="site-header">
      <div className="site-header__inner container">
        <Link href="/" className="site-header__brand" aria-label="Головна сторінка">
          <ImiLogo height={32} />
          <span className="site-header__title">
            <span className="display">Мапа медіа</span>
            <span className="site-header__sub">Інститут масової інформації</span>
          </span>
        </Link>
        <nav className="site-nav" aria-label="Основна навігація">
          <ul>
            {NAV.map((n) => (
              <li key={n.label}>
                {n.external ? (
                  <a href={n.href} className="site-nav__link" target="_blank" rel="noopener">
                    {n.label}
                    <ArrowUpRight size={14} aria-hidden />
                    <span className="sr-only">(відкриється в новій вкладці)</span>
                  </a>
                ) : (
                  <Link href={n.href} className="site-nav__link" aria-current={isActive(n.href) ? "page" : undefined}>
                    {n.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <button className="icon-btn site-header__menu" aria-expanded={open} aria-controls="mobile-nav" onClick={() => setOpen((v) => !v)}>
          {open ? <X size={22} aria-hidden /> : <List size={22} aria-hidden />}
          <span className="sr-only">{open ? "Закрити меню" : "Відкрити меню"}</span>
        </button>
      </div>
      <div id="mobile-nav" className="mobile-nav" hidden={!open}>
        <ul className="container">
          {NAV.map((n) => (
            <li key={n.label}>
              {n.external ? (
                <a href={n.href} target="_blank" rel="noopener">
                  {n.label} <ArrowUpRight size={16} aria-hidden />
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
    </header>
  );
}
