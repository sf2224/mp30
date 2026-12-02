import type { CSSProperties } from "react";
import type { MembershipStatus } from "@/lib/schema";

/**
 * Wave tile: a rounded gold square with the wave number, in the same metallic gold as
 * the White List card on the home page. Confirmed participation gets the gold; every
 * other state is a quiet dashed outline so the history never reads as a scoreboard.
 */
export function WaveMedal({ number, status, size = 64 }: { number: number; status: MembershipStatus; size?: number }) {
  const tone = status === "included" ? "gold" : status === "pending" ? "pending" : "empty";
  const style = { "--wm": `${size}px` } as CSSProperties;
  return (
    <span className={`wave-medal wave-medal--${tone}`} style={style} aria-hidden="true">
      <span className="wave-medal__n num">{number}</span>
    </span>
  );
}
