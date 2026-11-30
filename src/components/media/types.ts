import type { Coverage, Level, MediaType } from "@/lib/schema";

export type ClientItem = {
  id: string; slug: string; name: string; type: MediaType; coverage: Coverage | null; region: string | null; locality: string | null;
  logo: string | null; site: string | null; domain: string | null; wl: boolean; levels: [Level, Level, Level] | null; added: string | null; q: string;
};
