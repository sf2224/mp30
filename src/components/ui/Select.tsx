"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CaretDown, Check } from "@phosphor-icons/react/dist/ssr";

export type Option = { value: string; label: string; hint?: string };

/**
 * Custom select following the ARIA combobox-with-listbox pattern: keyboard (arrows, Home/End,
 * type-ahead, Enter, Escape), visible focus and a native-like announcement of the chosen value.
 */
export function Select({ label, value, options, onChange, hideLabel = false, className = "" }: { label: string; value: string; options: Option[]; onChange: (v: string) => void; hideLabel?: boolean; className?: string }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ s: "", t: 0 });
  const current = options.find((o) => o.value === value) ?? options[0]!;

  useEffect(() => {
    if (!open) return;
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    const onDoc = (e: MouseEvent) => {
      if (!list.current?.contains(e.target as Node) && !btn.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, options, value]);

  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const choose = (i: number) => {
    const o = options[i];
    if (o) onChange(o.value);
    setOpen(false);
    btn.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const last = options.length - 1;
    if (!open && ["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); setOpen(true); return; }
    if (!open) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(last, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(last); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(active); }
    else if (e.key === "Escape" || e.key === "Tab") { setOpen(false); }
    else if (e.key.length === 1) {
      const now = Date.now();
      typed.current = { s: (now - typed.current.t < 600 ? typed.current.s : "") + e.key.toLowerCase(), t: now };
      const i = options.findIndex((o) => o.label.toLowerCase().startsWith(typed.current.s));
      if (i >= 0) setActive(i);
    }
  };

  return (
    <div className={`select ${className}`}>
      <span id={`${id}-l`} className={hideLabel ? "sr-only" : "select__label"}>{label}</span>
      <button
        ref={btn}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-lb`}
        aria-labelledby={`${id}-l ${id}-v`}
        aria-activedescendant={open ? `${id}-o${active}` : undefined}
        className="select__button"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={onKey}
      >
        <span id={`${id}-v`} className="select__value">{current.label}</span>
        <CaretDown size={16} aria-hidden className="select__caret" />
      </button>
      {open ? (
        <div className="select__pop">
        <ul ref={list} id={`${id}-lb`} role="listbox" aria-labelledby={`${id}-l`} className="select__list" tabIndex={-1}>
          {options.map((o, i) => (
            <li
              key={o.value}
              id={`${id}-o${i}`}
              data-i={i}
              role="option"
              aria-selected={o.value === value}
              className={`select__option${i === active ? " is-active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(i)}
            >
              <span>{o.label}</span>
              {o.hint ? <span className="select__hint num">{o.hint}</span> : null}
              {o.value === value ? <Check size={16} aria-hidden className="select__check" /> : null}
            </li>
          ))}
        </ul>
        </div>
      ) : null}
    </div>
  );
}
