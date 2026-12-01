"use client";

import { useEffect } from "react";

/**
 * Gentle 3D tilt that follows the pointer (desktop only, off with reduced motion).
 * Writes CSS variables; the stylesheet turns them into rotateX/rotateY, a glare and a small parallax.
 */
export function Tilt({ selector }: { selector: string }) {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = [...document.querySelectorAll<HTMLElement>(selector)];
    const off: (() => void)[] = [];
    for (const el of els) {
      let raf = 0;
      const move = (e: PointerEvent) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const r = el.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width - 0.5;
          const py = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty("--rx", `${(-py * 7).toFixed(2)}deg`);
          el.style.setProperty("--ry", `${(px * 9).toFixed(2)}deg`);
          el.style.setProperty("--px", px.toFixed(3));
          el.style.setProperty("--py", py.toFixed(3));
          el.style.setProperty("--gx", `${((px + 0.5) * 100).toFixed(1)}%`);
          el.style.setProperty("--gy", `${((py + 0.5) * 100).toFixed(1)}%`);
        });
      };
      const enter = () => el.classList.add("is-tilting");
      const leave = () => {
        cancelAnimationFrame(raf);
        el.classList.remove("is-tilting");
        for (const k of ["--rx", "--ry", "--px", "--py"]) el.style.removeProperty(k);
      };
      el.addEventListener("pointerenter", enter);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      off.push(() => { el.removeEventListener("pointerenter", enter); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
    }
    return () => off.forEach((f) => f());
  }, [selector]);
  return null;
}
