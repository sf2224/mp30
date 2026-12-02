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
    // iOS ignores overflow:hidden on the root for touch scrolling, so on touch
    // screens the body is pinned in place and the scroll position restored on close.
    const pin = window.matchMedia("(pointer: coarse)").matches;
    const scrollY = window.scrollY;
    const body = document.body.style;
    const prevBody = { position: body.position, top: body.top, left: body.left, right: body.right };
    if (pin) Object.assign(body, { position: "fixed", top: `-${scrollY}px`, left: "0", right: "0" });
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
      if (pin) { Object.assign(body, prevBody); window.scrollTo({ top: scrollY, behavior: "instant" }); }
      (opener.current as HTMLElement | null)?.focus?.();
    };
  }, [open]);

  // Phones: pull the top bar down to close the sheet.
  const drag = useRef<{ y: number; dy: number; id: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const onGrabDown = (e: React.PointerEvent<HTMLDivElement>) => {
    drag.current = { y: e.clientY, dy: 0, id: e.pointerId };
    e.currentTarget.setPointerCapture(e.pointerId);
    panel.current?.classList.remove("is-settling");
    setDragging(true);
  };
  const onGrabMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !panel.current) return;
    d.dy = Math.max(0, e.clientY - d.y);
    panel.current.style.transform = d.dy ? `translateY(${d.dy}px)` : "";
  };
  const onGrabUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (!d || !panel.current) return;
    if (d.dy > Math.min(120, panel.current.offsetHeight * 0.2)) { onClose(); return; }
    panel.current.classList.add("is-settling");
    panel.current.style.transform = "";
  };
  useEffect(() => { if (!mounted && panel.current) panel.current.style.transform = ""; }, [mounted]);

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <div className={`dialog dialog--${variant}${closing ? " is-closing" : ""}${dragging ? " is-dragging" : ""}`} role="presentation">
      <div className="dialog__backdrop" onClick={onClose} />
      <div ref={panel} className="dialog__panel" role="dialog" aria-modal="true" aria-label={labelledBy ? undefined : title} aria-labelledby={labelledBy} tabIndex={-1}>
        <div className="dialog__grab" aria-hidden onPointerDown={onGrabDown} onPointerMove={onGrabMove} onPointerUp={onGrabUp} onPointerCancel={onGrabUp} />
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
