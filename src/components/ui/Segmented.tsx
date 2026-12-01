"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";

export type Segment = { value: string; label: string; count?: number };

const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Single-choice pill group built on native radio inputs, so arrows, Tab and screen readers work
 * as expected. A dark pill slides to the chosen option (transform only); scrolls sideways when narrow.
 */
export function Segmented({ legend, value, options, onChange, size = "md" }: { legend: string; value: string; options: Segment[]; onChange: (v: string) => void; size?: "md" | "sm" }) {
  const name = useId();
  const root = useRef<HTMLFieldSetElement>(null);

  useIso(() => {
    const el = root.current;
    if (!el) return;
    const sync = () => {
      const on = el.querySelector<HTMLElement>("label.is-on");
      if (!on) { el.classList.remove("has-ind"); return; }
      el.style.setProperty("--ind-x", `${on.offsetLeft}px`);
      el.style.setProperty("--ind-w", `${on.offsetWidth}px`);
      el.classList.add("has-ind");
    };
    sync();
    requestAnimationFrame(() => el.classList.add("is-live"));
    // Labels change width when fonts load or text is enlarged, so watch each of them, not only the group
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    el.querySelectorAll("label").forEach((l) => ro.observe(l));
    document.fonts?.ready.then(sync).catch(() => {});
    return () => ro.disconnect();
  }, [value, options.map((o) => `${o.label}${o.count ?? ""}`).join("|")]);

  return (
    <fieldset ref={root} className={`seg seg--${size}`}>
      <legend className="sr-only">{legend}</legend>
      <span className="seg__ind" aria-hidden="true" />
      {options.map((o) => (
        <label key={o.value} className={`seg__item${value === o.value ? " is-on" : ""}`}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
          <span>{o.label}</span>
          {o.count !== undefined ? <span className="seg__n num">{o.count}</span> : null}
        </label>
      ))}
    </fieldset>
  );
}
