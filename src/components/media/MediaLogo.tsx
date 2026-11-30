"use client";

import { useState } from "react";
import { asset } from "@/lib/paths";

function initials(name: string): string {
  const clean = name.replace(/[«»"“”„()]/g, " ").replace(/^(Телеканал|Радіо|Інформаційне агентство|ІА|Газета|Тижневик)\s+/i, "");
  const words = clean.split(/[\s.\-–—:]+/).filter((w) => /[\p{L}\d]/u.test(w));
  return (words.slice(0, 2).map((w) => [...w][0]).join("") || "М").toUpperCase();
}

/** Fixed square box, contain-fit logo, lazy. Falls back to a branded placeholder with the IMI dots. */
export function MediaLogo({ src, name, size = 48 }: { src: string | null; name: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  const url = asset(src);
  return (
    <span className="media-logo" style={{ width: size, height: size }}>
      {url && !failed ? (
        <img src={url} alt="" width={size} height={size} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      ) : (
        <span className="media-logo__ph" aria-hidden="true">
          <span className="display" style={{ fontSize: Math.round(size * 0.34) }}>{initials(name)}</span>
          <span className="media-logo__dots"><i /><i /><i /></span>
        </span>
      )}
    </span>
  );
}
