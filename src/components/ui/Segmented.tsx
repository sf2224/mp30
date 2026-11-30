"use client";

import { useId } from "react";

export type Segment = { value: string; label: string; count?: number };

/** Single-choice group built on native radio inputs, so arrows, Tab and screen readers work as expected. */
export function Segmented({ legend, value, options, onChange, variant = "segmented" }: { legend: string; value: string; options: Segment[]; onChange: (v: string) => void; variant?: "segmented" | "chips" }) {
  const name = useId();
  return (
    <fieldset className={variant === "chips" ? "chips" : "segmented"}>
      <legend className="sr-only">{legend}</legend>
      {options.map((o) => (
        <label key={o.value} className={variant === "chips" ? "chip" : "segmented__item"}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="sr-only" />
          <span>{o.label}</span>
          {o.count !== undefined ? <span className="num count">{o.count}</span> : null}
        </label>
      ))}
    </fieldset>
  );
}
