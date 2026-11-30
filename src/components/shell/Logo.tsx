import { asset } from "@/lib/paths";

/** The IMI logo, used exactly as supplied (imi.svg). Dark tile, so it goes on light backgrounds only. */
export function ImiLogo({ height = 32 }: { height?: number }) {
  const width = Math.round((height * 230) / 167);
  return <img src={asset("/brand/imi.svg")!} width={width} height={height} alt="Інститут масової інформації" />;
}
