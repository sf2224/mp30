import { site, regions } from "./site";
import type { ProfileContext } from "@/components/media/ProfileBody";

export function profileContext(): ProfileContext {
  return {
    waves: site.waves,
    currentWaveId: site.currentWaveId,
    regions: regions.map((r) => ({ id: r.id, name: r.name })),
    methodology: { versions: site.methodology.versions.map(({ id, version, title, sourceUrl }) => ({ id, version, title, sourceUrl })) },
    demo: site.demo,
    reportEmail: site.config.reportEmail,
    whiteListUrl: site.config.whiteListUrl,
  };
}
