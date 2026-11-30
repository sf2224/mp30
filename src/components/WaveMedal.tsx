import type { MembershipStatus } from "@/lib/schema";

/**
 * Wave medallion. Confirmed participation is a gold coin with a milled edge and the wave
 * number; every other state is a quiet outline so the history never reads as a scoreboard.
 * The dotted ring repeats the concentric rings of the map, the product's signature.
 */
export function WaveMedal({ number, status, size = 64 }: { number: number; status: MembershipStatus; size?: number }) {
  const included = status === "included";
  const pending = status === "pending";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="wave-medal">
      {included ? (
        <>
          <circle cx="32" cy="32" r="31" fill="#f8c828" />
          <circle cx="32" cy="32" r="31" fill="none" stroke="#a87912" strokeOpacity="0.35" strokeWidth="1" />
          <circle cx="32" cy="32" r="27.25" fill="none" stroke="#fff7df" strokeWidth="1.25" strokeDasharray="0.1 3.1" strokeLinecap="round" />
          <circle cx="32" cy="32" r="23.5" fill="#fff7df" stroke="#e6d19a" strokeWidth="1" />
          <text x="32" y="33" textAnchor="middle" dominantBaseline="central" fontFamily="KyivType Sans, KyivType Sans Fallback, sans-serif" fontWeight="700" fontSize="22" fill="#6e4f0b">
            {number}
          </text>
        </>
      ) : (
        <>
          <circle cx="32" cy="32" r="30.5" fill={pending ? "#fffbef" : "#ffffff"} stroke={pending ? "#e6d19a" : "#d6d3e0"} strokeWidth="1.25" strokeDasharray="3 3.2" />
          <circle cx="32" cy="32" r="23.5" fill="none" stroke="#ebe9f1" strokeWidth="1" />
          <text x="32" y="33" textAnchor="middle" dominantBaseline="central" fontFamily="KyivType Sans, KyivType Sans Fallback, sans-serif" fontWeight="700" fontSize="20" fill={pending ? "#a87912" : "#a9a6b6"}>
            {number}
          </text>
        </>
      )}
    </svg>
  );
}

/** The signature stamp: "Хвиля 6 · II півр. 2026" with a small ringed number. */
export function WaveStamp({ number, label, tone = "ink" }: { number: number; label: string; tone?: "ink" | "gold" }) {
  return (
    <span className={`wave-stamp wave-stamp--${tone}`}>
      <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="9.25" fill="none" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="0.1 2.2" strokeLinecap="round" />
        <circle cx="10" cy="10" r="6.75" fill="none" stroke="currentColor" strokeWidth="1" />
        <text x="10" y="10.6" textAnchor="middle" dominantBaseline="central" fontFamily="KyivType Sans, KyivType Sans Fallback, sans-serif" fontWeight="700" fontSize="8.5" fill="currentColor">
          {number}
        </text>
      </svg>
      <span>Хвиля {number}</span>
      <span aria-hidden="true" className="wave-stamp__sep">·</span>
      <span>{label}</span>
    </span>
  );
}
