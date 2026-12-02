"use client";

import { useEffect, useRef, useState } from "react";
import { Check, EnvelopeSimple } from "@phosphor-icons/react/dist/ssr";

/** Copies text to the clipboard; falls back to a hidden textarea where the Clipboard API is missing. */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { /* not supported */ }
    ta.remove();
    return ok;
  }
}

/**
 * The email address as a button that copies it instead of opening a mail app.
 * A small note above the button confirms the copy. With `label`, the button shows
 * that text and the note names the address.
 */
export function CopyEmail({ email, className = "", label, icon = 16, inline = false }: { email: string; className?: string; label?: string; icon?: number | false; inline?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(email);
    if (!ok) { window.prompt("Скопіюйте адресу", email); return; }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  const Icon = copied ? Check : EnvelopeSimple;
  return (
    <button type="button" className={`copy-mail${inline ? " copy-mail--inline" : ""}${copied ? " is-copied" : ""} ${className}`.trim()} onClick={onClick} title="Скопіювати адресу">
      {icon ? <Icon size={icon} weight="bold" aria-hidden /> : null}
      {label ?? email}
      <span className="sr-only">(скопіювати адресу)</span>
      <span className="copy-mail__tip" aria-hidden>{label ? `Скопійовано ${email}` : "Адресу скопійовано"}</span>
      <span className="sr-only" role="status">{copied ? "Адресу скопійовано" : ""}</span>
    </button>
  );
}
