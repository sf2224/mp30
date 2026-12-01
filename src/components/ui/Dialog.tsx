"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "@phosphor-icons/react/dist/ssr";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog: a centred popup (full-screen sheet on phones) or a bottom sheet.
 * Opens with a spring scale-in and closes with a short fade before it unmounts.
 * Focus is trapped inside, Escape closes, focus returns to the element that opened it.
 */
export function Dialog({ open, onClose, title, children, variant = "modal", labelledBy }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode; variant?: "modal" | "sheet"; labelledBy?: string }) {
  const panel = useRef<HTMLDivElement>(null);
  const opener = useRef<Element | null>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const last = useRef<React.ReactNode>(children);
  if (open) last.current = children;

  useEffect(() => {
    if (open) { setMounted(true); setClosing(false); return; }
    if (!mounted) return;
    const quick = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setClosing(true);
    const t = window.setTimeout(() => { setMounted(false); setClosing(false); }, quick ? 0 : 200);
    return () => window.clearTimeout(t);
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const t = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus() ?? panel.current?.focus(), 20);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.stopPropagation(); closeRef.current(); return; }
      if (e.key !== "Tab" || !panel.current) return;
      const els = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!els.length) return;
      const first = els[0]!, last = els[els.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey, true);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey, true);
      document.documentElement.style.overflow = prevOverflow;
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <div className={`dialog dialog--${variant}${closing ? " is-closing" : ""}`} role="presentation">
      <div className="dialog__backdrop" onClick={onClose} />
      <div ref={panel} className="dialog__panel" role="dialog" aria-modal="true" aria-label={labelledBy ? undefined : title} aria-labelledby={labelledBy} tabIndex={-1}>
        <button type="button" className="round dialog__close" onClick={onClose} data-autofocus>
          <X size={20} weight="bold" aria-hidden />
          <span className="sr-only">Закрити</span>
        </button>
        <div className="dialog__scroll">{open ? children : last.current}</div>
      </div>
    </div>,
    document.body,
  );
}
