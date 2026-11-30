export const BASE = process.env.NEXT_PUBLIC_BASE_PATH || "";
/** Prefix a public asset path with the deployment base path. next/link handles page links itself. */
export const asset = (p: string | null | undefined) => (p ? (p.startsWith("http") ? p : `${BASE}${p.startsWith("/") ? p : "/" + p}`) : null);
