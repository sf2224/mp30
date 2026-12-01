"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Pauses decorative CSS motion ([data-motion]) when it is off-screen or the tab is hidden,
 * so the rotating rings cost nothing when nobody sees them.
 */
export function MotionGate() {
  const pathname = usePathname();
  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-motion]")];
    const seen = new Map<Element, boolean>();
    const apply = (el: Element) => el.setAttribute("data-paused", String(document.hidden || !seen.get(el)));
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { seen.set(e.target, e.isIntersecting); apply(e.target); }));
    els.forEach((el) => io.observe(el));
    const vis = () => els.forEach(apply);
    document.addEventListener("visibilitychange", vis);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, [pathname]);
  return null;
}
